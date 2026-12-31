/* Shared by the stand-alone browser game and the room server. */
(function (root) {
  'use strict';
  const world = () => root.WORLD || (typeof require === 'function' && require('./world.js'));
  const mystery = () => root.MYSTERY || require('./mystery.js');
  const pitches = ['도', '레', '미', '파', '솔', '라', '시'];
  const phrases = [['라', '파', '시'], ['미', '도', '라'], ['시', '레', '파'], ['솔', '미', '도']];
  const rounds = (root.ELISE_SCORE || require('./score-timing.js')).roundDurationsMs;
  const shadowAdvancePerRound = [.73,.79,.86,.90];
  const reach = 1.48, interactionRange = 2.12;
  const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  const actors = s => Object.values(s.players);
  const isFree = p => p && !p.away && !p.trapped;
  const S = k => world().spots[k];
  const darkRooms = () => Object.fromEntries(Object.keys(world().lightSwitches).map(id=>[id,false]));
  const freshWashroom = now => ({taps:[false,false],plugs:[false,false],volumes:[0,0],waterAt:[now,now],
    stalls:[true,true],stallUntil:[0,0],entryOpen:true,cleared:0,printAt:null});
  function addLog(s, message) {
    s.log.unshift(message);
    s.log.length = Math.min(s.log.length, 6);
    s.lastEvent = (s.lastEvent || 0) + 1;
  }
  function actor(id, now) {
    const spawn = world().spawn;
    const x=id==='p2' && world().canStand(1,spawn.x+.5,spawn.z)?spawn.x+.5:spawn.x;
    return {id, x, z:spawn.z, floor:1, yaw:spawn.yaw || 0, pitch:spawn.pitch || 0,
      lamp:true, trapped:false, knocks:0, warp:0, movedAt:now};
  }
  function create(mode = 'solo', now = Date.now()) {
    const model = S('mannequin');
    return {mode:mode === 'solo' ? 'solo' : 'coop', phase:mode === 'solo' ? 'active' : 'waiting',
      day:1,practice:false,bell:null,afterSteps:null,lights:darkRooms(),washroom:freshWashroom(now),mystery:mystery().create(),
      players:{p1:actor('p1', now)}, items:{heart:false, cloth:false},
      book:null, bookDrop:{...S('book')}, eastOpen:false, eastLatch:null, washKnockAt:null, log:[], lastEvent:0, tickAt:now,
      science:{sealed:false, installed:false, stand:false, watched:false, due:0, x:model.targetX,z:model.targetZ,
        yaw:0,neck:0,gaze:0,stepAt:null,notch:1+Math.floor(Math.random()*7)},
      music:{sealed:false, ...quietMusic(), pattern:[]}};
  }
  function quietMusic() {
    return {startedAt:0,round:0,due:0,progress:0,imprints:0,lastStamp:null,lastKey:null,steadyBy:null,door:null,
      hushUntil:0,playerStarted:null,guardBy:null,guardSince:0,shadow:null,cue:null};
  }
  function startMusicDay(s,now) {
    s.day=2;
    s.bell=null;
    s.lockup=null;
    s.lights=darkRooms();
    s.washroom=freshWashroom(now);
    s.washKnockAt=null;
    Object.assign(s.science,{sealed:true,due:0,watched:false,stand:false});
    Object.assign(s.music,quietMusic(),{sealed:false,pattern:phrases[Math.floor(Math.random()*phrases.length)].slice(),
      sealCode:Math.floor(Math.random()*world().lid.orders.length)});
  }
  function returnForSecondDay(s,now) {
    startMusicDay(s,now);
    if(!s.book)s.bookDrop={...S('book')};
    for(const p of actors(s)) {
      const warp=p.warp+1;
      Object.assign(p,actor(p.id,now),{warp});
    }
    const notice='1일차 과학실 봉인 완료. 2일차, 다시 1층 현관이다.';
    addLog(s,notice);
    return notice;
  }
  function createMusicPractice(now=Date.now()) {
    const s=create('solo',now);
    startMusicDay(s,now);
    s.practice=true;s.items.heart=true;s.items.cloth=true;
    const door=S('musicDoor');
    const opening=world().floors[door.floor].doors.find(d=>d.room==='music' && d.role==='front');
    const piano=S('piano');
    const p=s.players.p1;
    p.x=opening.x+.38*opening.slide+1.45*door.normalX;p.z=opening.z+1.45*door.normalZ;
    const pullYaw=Math.atan2(door.targetX-p.x,door.targetZ-p.z);
    const pianoYaw=Math.atan2(piano.targetX-p.x,piano.targetZ-p.z);
    p.floor=door.floor;p.pitch=-.20;
    p.yaw=Math.atan2(Math.sin(pullYaw)+Math.sin(pianoYaw),Math.cos(pullYaw)+Math.cos(pianoYaw));
    s.book='p1';s.bookDrop=null;
    Object.assign(s.mystery,{bookFound:true,chalkNotes:s.music.pattern.slice(0,2),mirrorNote:s.music.pattern[2],
      sealLeft:true,sealRight:true});
    addLog(s,'음악실 문틈에서 낡은 피아노 소리가 새어 나온다.');
    return s;
  }
  function addPlayer(s, now = Date.now()) {
    if (s.phase !== 'waiting' || s.players.p2) return false;
    s.players.p2 = actor('p2',now);
    s.phase = 'active';
    addLog(s,'두 탐사자가 현관에 모였다.');
    return true;
  }
  function room(p) {
    return world().roomAt(p.floor,p.x,p.z)?.id;
  }
  function clearPath(floor, a, b, radius) {
    const n = Math.max(1,Math.ceil(dist(a,b)/.18));
    for(let i=1;i<=n;i++) {
      if(!world().canStand(floor,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,radius)) return false;
    }
    return true;
  }
  function nearby(p, target, r=reach) {
    return target && p.floor === target.floor && dist(p,target)<=r && clearPath(p.floor,p,target,.025);
  }
  // Separating-axis test for an eye-height sight segment against a wall or tall prop.
  function cutsSight(a,b,x1,z1,x2,z2) {
    const dx=(b.x-a.x)/2, dz=(b.z-a.z)/2;
    const hx=(x2-x1)/2, hz=(z2-z1)/2;
    const mx=a.x+dx-(x1+x2)/2, mz=a.z+dz-(z1+z2)/2;
    return Math.abs(mx)<=hx+Math.abs(dx) && Math.abs(mz)<=hz+Math.abs(dz)
      && Math.abs(mx*dz-mz*dx)<=hx*Math.abs(dz)+hz*Math.abs(dx)+1e-8;
  }
  const targetHeights={book:.56,heart:.99,cloth:.91,mannequin:1.25,piano:.94,metronome:1.05,
    musicDoor:.96,musicRearDoor:.96,exit:1.20,east2:.95,rescue:1.10,give:1.30};
  const propHeights={cabinet:1.64,locker:1.83,rescue:1.83,stallSide:2.14,stallJamb:2.14,stallDoor:2.07,gate:2.5,shelf:1.74,
    hallCabinet:1.91,specimenCase:2.35,paintShelf:.91,
    medical:1.96,janitor:1.9,stack:1.31,fallen:.79,cartons:1.28,dutyChair:1.04,dutyDesk:.79,
    desk:.78,labtable:.86,bench:.53,pianoBench:.53,chair:.86,bed:.72,plinth:1.65,easel:1.7,piano:1.55};
  // Clip the horizontal ray to the portion low enough to hit each piece of furniture.
  function blockedReach(plan,p,end,eyeY,key,washroom,now) {
    if(world().washEntry.blocksSight(p,end,washroom,key,cutsSight,now))return true;
    for(const w of plan.walls){
      if(cutsSight(p,end,w.x1-.075,w.z1-.075,w.x2+.075,w.z2+.075))return true;
    }
    for(const base of plan.props){
      const q=world().propBounds(base,washroom);
      const height=propHeights[q.type];
      if(!q.solid || !height || (height<eyeY && height<end.y))continue;
      if(q.type==='stallDoor' && key==='stall:'+q.number)continue;
      if(key==='piano' && q.type==='piano'){
        // The keys are on the local +Z edge. The raised lid hides them from behind.
        if((p.x-q.x)*Math.sin(q.yaw)+(p.z-q.z)*Math.cos(q.yaw)<q.d*.25)return true;
        continue;
      }
      if((key==='rescue' && q.type==='rescue') || (key==='exit' && q.type==='gate'))continue;
      const a=height<eyeY?(eyeY-height)/(eyeY-end.y):0;
      const b=height<end.y?(height-eyeY)/(end.y-eyeY):1;
      const dx=end.x-p.x,dz=end.z-p.z;
      if(cutsSight({x:p.x+a*dx,z:p.z+a*dz},{x:p.x+b*dx,z:p.z+b*dz},
        q.x-q.hw,q.z-q.hd,q.x+q.hw,q.z+q.hd))return true;
    }
    return false;
  }
  function targetScore(s,p,key,spot) {
    if(!spot)return -Infinity;
    const dropped=key==='book' && !spot.id;
    const tread=dropped?world().stairBookPosition(spot):null;
    if(!tread && spot.floor!==p.floor)return -Infinity;
    if(key==='east1' && (p.away || room(p)!==spot.room))return -Infinity;
    if(key==='rescue' && (room(p)!==spot.room || p.z<=world().lockup.z))return -Infinity;
    const lightSwitch=key.startsWith('lightSwitch:');
    const fixture=/^(tap|plug|stall):/.test(key);
    if((lightSwitch || fixture || key==='metronome') && room(p)!==spot.room)return -Infinity;
    // Test the reticle against both panes, not just the centre rail.
    if(key==='mirrorCode'){
      const glass=world().washroom.mirror;
      const toward=-Math.sin(p.yaw)*Math.cos(p.pitch);
      if(room(p)!==spot.room || toward<=0 || p.x<=glass.x)return -Infinity;
      const distance=(p.x-glass.x)/toward;
      if(distance>2.4)return -Infinity;
      const y=1.59+distance*Math.sin(p.pitch);
      const z=p.z+distance*Math.cos(p.yaw)*Math.cos(p.pitch);
      if(y<glass.low || y>glass.high || Math.abs(z-glass.z)>glass.half ||
         blockedReach(world().floors[1],p,{x:glass.x,y,z},1.59,key,s.washroom,s.tickAt))return -Infinity;
      return 1-.014*distance;
    }
    let x=spot.targetX ?? spot.x,z=tread?.z ?? spot.targetZ ?? spot.z;
    if(key==='mannequin'){x=s.science.x;z=s.science.z;}
    if(spot.insideX!==undefined && room(p)!==spot.room){
      x=spot.insideX;z=spot.insideZ;
    }
    const dx=x-p.x,dz=z-p.z,range=lightSwitch?1.42:fixture?1.66:key==='give'?1.65:interactionRange;
    const horizontal=Math.hypot(dx,dz);
    if(horizontal>range)return -Infinity;
    const w=world(),eyeY=1.59+w.relativeHeight(p.floor,p.x,p.z);
    // The two flights share a floor plan, but not a reach through their rail.
    if(dropped && (tread || w.stairAt(p.x,p.z)) && !clearPath(p.floor,p,tread||spot,.14))return -Infinity;
    const ground=tread?tread.y-(p.floor-1)*w.floorHeight:w.relativeHeight(p.floor,x,z);
    const y=(spot.targetY ?? (dropped ? .10 : targetHeights[key]))+ground;
    const dy=y-eyeY,distance=Math.hypot(horizontal,dy);
    const forward=Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz;
    if(horizontal>.22 && forward<0)return -Infinity;
    const alignment=(forward*Math.cos(p.pitch)+dy*Math.sin(p.pitch))/Math.max(.001,distance);
    const isClue=['hallClock','wetTrace','deskMemo','dutyPane','broadcastLog','paMixer','chalkCode','stallKey','looseThread','heartCabinet'].includes(key)
      || key.startsWith('rag') || key.startsWith('roll') || Boolean(mystery().finds[key]);
    const angle=key.startsWith('plug:') ? .977 : (fixture || lightSwitch || isClue || key==='rescue') ? .93 : .77;
    if(alignment<angle || blockedReach(w.floors[p.floor],p,{x,y,z},eyeY,key,s.washroom,s.tickAt))return -Infinity;
    // Prefer the subject nearest the reticle when the player can reach two objects.
    return alignment-(fixture?.014:.065)*distance;
  }
  function washTarget(s,p){
    if(room(p)!=='restroom')return null;
    const w=world(),state=s.washroom;
    let best=null,highest=-Infinity;
    function consider(t,label,x=t.targetX,z=t.targetZ,y=t.targetY){
      const score=targetScore(s,p,t.id,{...t,targetX:x,targetZ:z,targetY:y});
      if(score>highest){highest=score;best={target:t.id,label,kind:'use',score};}
    }
    for(let i=0;i<2;i++){
      const n=i+1,t=S('tap:'+n),plug=S('plug:'+n),door=S('stall:'+n);
      consider(t,t.name+' '+(state.taps[i]?'잠그기':'틀기'));
      const plugLabel=plug.name+' '+(state.plugs[i]?'빼기':'끼우기');
      consider(plug,plugLabel);
      if(!state.plugs[i])consider(plug,plugLabel,.210,w.washroom.basinZ[i]-.18,.845);
      const pose=w.stallPose(i,state.stalls[i]?1:0),sn=Math.sin(pose.yaw),cs=Math.cos(pose.yaw);
      const facing=(p.x-pose.x)*sn+(p.z-pose.z)*cs>=0?.066:-.066;
      const label=door.name+' '+(state.stalls[i]?'닫기':'열기');
      for(const offset of [.484,0]){
        consider(door,label,pose.x+offset*cs+facing*sn,pose.z-offset*sn+facing*cs);
      }
    }
    return best;
  }
  function shinesOn(p,target,floor,range,cosine) {
    if(p.away || p.trapped || p.fitting || !p.lamp || p.floor!==floor) return false;
    const dx=target.x-p.x, dz=target.z-p.z;
    const d2=dx*dx+dz*dz;
    if(d2>range*range || d2<.000001) return false;
    const along=(Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz)*Math.cos(p.pitch);
    if(along<=0) return false;
    const school=world(),lampY=1.368+school.relativeHeight(floor,p.x,p.z);
    // Maximize the beam's normalized dot product along the chest-to-face segment.
    const up=Math.sin(p.pitch);
    const dy=Math.max(1.23-lampY,Math.min(1.55-lampY,d2*up/along));
    const dot=along+up*dy;
    if(dot<=0 || dot*dot<=cosine*cosine*(d2+dy*dy)) return false;
    const plan=school.floors[floor];
    for(const w of plan.walls) {
      if(cutsSight(p,target,w.x1-.075,w.z1-.075,w.x2+.075,w.z2+.075)) return false;
    }
    return !plan.props.some(q=>school.blocksLamp(q)
      && cutsSight(p,target,q.x-q.hw,q.z-q.hd,q.x+q.hw,q.z+q.hd));
  }
  const looking=(s,p)=>shinesOn(p,s.science,S('mannequin').floor,14,.88);
  // The lacquer on the outer ring stays put, even after reloading an older solo game.
  function pinMark(s){
    const n=s.science.notch;
    return Number.isInteger(n) && n>=1 && n<=7?n:3;
  }
  function pinSupported(s,id){
    return s.mode==='solo'?s.science.stand:actors(s).some(p=>p.id!==id && looking(s,p));
  }
  const canFit=s=>s.day===1 && !s.science.installed && !s.science.sealed &&
    (s.mode==='coop'||s.science.stand) && s.items.heart && s.mystery.chestPin && s.mystery.stubDriver;
  function warpTo(p,spot,now) {
    Object.assign(p,{x:spot.x,z:spot.z,floor:spot.floor,yaw:spot.yaw || 0,pitch:0,warp:p.warp+1,movedAt:now});
  }
  function resetMusic(s) {
    Object.assign(s.music,quietMusic());
  }
  const shadowStart=2.35,shadowTravel=3.25,shadowThreshold=shadowStart/shadowTravel;
  // A held shadow retreats. Once the keys stop, its last pose remains in
  // the snapshot while the fourth performance still limits the seal.
  function shadowInside(m){
    return Boolean(m.startedAt && !m.sealed && m.progress<3 && !m.guardBy && !m.steadyBy &&
      m.shadow && m.shadow.progress>shadowThreshold);
  }
  function shadowPosition(door,progress) {
    const distance=shadowStart-progress*shadowTravel;
    const role=door.id==='musicRearDoor'?'back':'front';
    const opening=world().floors[door.floor].doors.find(d=>d.room==='music' && d.role===role);
    return {x:opening.x+door.normalX*distance,z:opening.z+door.normalZ*distance,progress,held:false};
  }
  function missingPitch(c){
    if(c.chalkNotes.length!==2)return '악보의 첫 두 칸에 분필 가루만 묻어 있다.';
    return c.mirrorNote?'':'물에 번진 마지막 음이 아직 비어 있다.';
  }
  function openMusic(s,id,key,now) {
    const m=s.music;
    if(m.sealed) return '열린 문 너머로 고요한 음악실이 보인다.';
    if(m.startedAt){
      if(m.progress===3)return '두 고리가 멎었다. 피아노 뚜껑에 인장을 찍을 시간은 아직 흐르고 있다.';
      if(now<m.hushUntil)return '문 너머가 고요하다. 고리의 떨림까지 뚝 끊겼다.';
      if(m.steadyBy||m.guardBy){
        const blank=missingPitch(s.mystery);
        if(blank)return '고리는 멎었다. '+blank;
        if(supportsPianist(m,id))return '고리가 멎었다. 피아노 쪽에서 건반이 떨리던 소리도 그쳤다.';
        if(s.mode==='solo')return '불빛 안에서만 고리가 멎는다. 창가의 추는 아직 흔들린다.';
        return m.guardBy===id?'내 불빛 안에서 얼굴이 멈췄다. 짝의 건반도 잠잠해졌을까?':
          '내 손안에서 추가 떤다. 짝의 건반은 이제 잠잠해졌을까?';
      }
      if(key!==m.door)return '이 고리는 차갑다. '+hauntedDoor(m)+' 쪽에서만 쇠가 부딪힌다.';
      return s.mystery.pullRead?'손바닥을 타고 박자가 전해진다. 쪽지 속 추와 같은 박자다.':
        '고리가 떨릴 때마다 옆에 붙은 쪽지가 살짝 들린다.';
    }
    if(s.mode==='coop'){
      const partner=actors(s).find(p=>p.id!==id);
      if(partner?.trapped)return '2-B에서 사물함이 덜컹거린다. 먼저 동료를 꺼내 줘야 한다.';
      if(!isFree(partner))return '맞은편에 손자국 하나가 비어 있다. 동료가 돌아와야 문고리가 돈다.';
    }
    if(!s.book) return '손잡이에 새겨진 무늬가 수첩 표지와 같다. '+notes(s,id);
    Object.assign(m,{startedAt:now,hushUntil:now+900,round:1,due:now+900+rounds[0],
      door:key,playerStarted:id,shadow:shadowPosition(S(key),0)});
    addLog(s,'문고리를 잡는 순간 피아노 소리가 뚝 끊겼다.');
    return '고리를 돌리자 소리가 끊겼다. 네 번째 연주가 끝나기 전에 봉인을 마쳐야 한다.';
  }
  function finalDeadline(m){
    if(!m.due || m.sealed)return 0;
    let deadline=m.due;
    for(let i=m.round;i<rounds.length;i++)deadline+=rounds[i];
    return deadline;
  }
  function supportsPianist(m,id) {
    return Boolean((m.steadyBy && m.steadyBy!==id) || (m.guardBy && m.guardBy!==id));
  }
  // The holder points to one recovered mark. Never read the hidden pattern or
  // accept a pitch from the wire. Both sides use the same reticle as note input.
  function duet(s,id){
    const m=s.music,c=s.mystery,index=m.progress;
    if(s.mode!=='coop' || s.day!==2 || s.phase!=='active' || !m.startedAt || m.sealed ||
      index>=3 || c.chalkNotes.length!==2 || !c.mirrorNote || !s.players[id])return null;
    const reader=s.players[s.book],player=s.players[s.book==='p1'?'p2':'p1'];
    if(!reader || !player || reader.trapped || player.trapped || reader.away || player.away ||
      (m.steadyBy!==reader.id && m.guardBy!==reader.id) || context(s,player.id).kind!=='piano')return null;
    const current=m.cue?.reader===reader.id && m.cue.index===index;
    const sent=current && m.cue.sent,asked=current && m.cue.asked;
    const mark=index===2?c.mirrorNote:c.chalkNotes[index];
    return {role:id===reader.id?'reader':'player',index,note:id===reader.id || sent?mark:'',sent,asked};
  }
  function cueAction(s,id,action){
    const d=duet(s,id);
    if(!d || d.sent)return '';
    const send=d.role==='reader';
    if(action!=='cue:'+(send?'send':'ask')+':'+d.index || (!send && d.asked))return '';
    s.music.cue={reader:s.book,index:d.index,asked:!send,sent:send};
    return '';
  }
  function checkCue(s){
    const cue=s.music.cue;
    if(cue && (cue.reader!==s.book || cue.index!==s.music.progress || !duet(s,s.book)))s.music.cue=null;
  }
  function capture(s,p,now,byBell=false) {
    if(!isFree(p)) return;
    s.music.cue=null;
    const path=s.bell?.paths?.[p.floor];
    if(byBell && path?.owner===p.id)path.stoppedAt=now;
    if(s.book===p.id) {
      s.book=null;
      s.bookDrop={floor:p.floor,x:p.x,z:p.z,room:room(p)};
    }
    p.trapped=true; p.knocks=0; p.caughtByBell=byBell;p.fitting=false;
    s.lockup={id:p.id,caughtAt:now,knockAt:null,firstKnockAt:null,drivenAt:null,freedAt:null};
    if(s.music.steadyBy===p.id) s.music.steadyBy=null;
    if(s.music.guardBy===p.id){s.music.guardBy=null;s.music.guardSince=0;}
    warpTo(p,S('rescue'),now);
    addLog(s,byBell?'발소리를 들켰다. 2-B 폐교실의 사물함이 닫혔다.':'2-B 폐교실에서 철제 사물함이 닫히는 소리가 났다.');
    if(s.mode==='coop' && actors(s).every(a=>a.trapped)) {
      s.phase='lost';
      addLog(s,'모두 2-B 폐교실에 갇혔다.');
    }
  }
  function release(s,p,now) {
    p.trapped=false; p.knocks=0; p.caughtByBell=false;
    s.lockup={...s.lockup,id:p.id,freedAt:now};
    const front=S('rescue'),rescuer=actors(s).find(q=>q!==p);
    const landing={...front};
    if(rescuer && dist(front,rescuer)<.68){
      const side={x:front.x+.82,z:front.z},back={x:front.x,z:front.z+.82};
      const clear=[side,back].filter(q=>world().canStand(2,q.x,q.z,.31))
        .sort((a,b)=>dist(b,rescuer)-dist(a,rescuer));
      if(clear.length)Object.assign(landing,clear[0]);
    }
    warpTo(p,landing,now);
    addLog(s,'2-B 폐교실의 잠금쇠가 풀렸다.');
  }
  // One school-wide warning. Only footsteps in the two corridors count.
  // Keep the deadlines on the game clock so solo reading pauses the bell.
  function inHall(p){
    return room(p)==='corridor'+p.floor;
  }
  function bellPhase(s,now=s.tickAt){
    const b=s.bell;
    if(!b || s.phase!=='active' || s.day!==1)return '';
    if(now<b.ringAt)return 'warning';
    if(now<b.endAt)return 'ring';
    return now<b.endAt+2200?'clear':'';
  }
  // One pupil per occupied corridor. Freeze the approach when the first
  // person stops, so turning or receiving another network packet never moves it.
  function startTrail(s,p,free){
    const paths=s.bell.paths??={};
    if(paths[p.floor])return;
    const side=p.x<8?1:p.x>48?-1:Math.sin(p.yaw)>=0?1:-1;
    const x=p.x+side*1.13;
    const clamp=z=>Math.min(9.98,Math.max(8.26,z));
    const other=free.find(a=>a!==p && a.floor===p.floor && (a.x-p.x)*side>0 && (a.x-p.x)*side<8);
    let z=clamp(p.z);
    if(other && Math.abs(z-other.z)<.54)z=clamp(other.z+(other.z>9.12?-.61:.61));
    paths[p.floor]={x,z,side,owner:p.id};
  }
  function dismissalTrail(s,floor,now=s.tickAt){
    const bell=s.bell,path=bell?.paths?.[floor];
    if(!path || s.day!==1 || s.practice || s.phase!=='active' || now<bell.ringAt)return null;
    if(path.stoppedAt!=null && now>=path.stoppedAt+550)return null;
    const time=Math.min(now,path.stoppedAt??now)-bell.ringAt;
    const count=Math.min(13,Math.floor(time/740)+1);
    const fade=path.stoppedAt!=null?1-(now-path.stoppedAt)/550:
      s.mystery.roll.traceAt!=null?1-(now-s.mystery.roll.traceAt)/900:1;
    if(fade<=0)return null;
    return {...path,floor,count,beat:time/740,fade:Math.min(1,fade),
      targetX:path.x,targetZ:path.z+.096*path.side,targetY:.004};
  }
  function tickBell(s,free,now){
    if(s.day!==1 || s.practice || !s.mystery.keyTaken)return;
    if(!s.bell && free.some(inHall)){
      s.bell={ringAt:now+3600,endAt:now+13600,feet:{}};
    }
    if(bellPhase(s,now)!=='ring')return;
    for(const p of free)if(inHall(p)){
      s.bell.feet[p.id]??={x:p.x,z:p.z};
      startTrail(s,p,free);
    }
  }
  // On the second night a second pair of feet keeps time with a long walk.
  // Stopping lets the other walker pass. Once placed, each floor keeps ONE
  // physical trail, even if a partner turns around or rejoins the room.
  const footInterval=410,walkLength=4.8;
  function canFollow(s){
    return s.day===2 && !s.practice && s.phase==='active' && s.mystery.bookFound &&
      !s.mystery.roll.released && (!s.music.startedAt || s.music.sealed);
  }
  function tickAfterSteps(s,free,now){
    if(!canFollow(s)){
      if(s.afterSteps)s.afterSteps.walk={};
      return;
    }
    const {walk,paths}=s.afterSteps??={walk:{},paths:{}};
    for(const id of Object.keys(walk)){
      const p=s.players[id];
      if(!free.includes(p) || !inHall(p) || p.floor!==walk[id].floor || p.warp!==walk[id].warp ||
         paths[p.floor] || now-walk[id].stamp>1100)delete walk[id];
    }
    for(const p of free){
      if(!inHall(p) || paths[p.floor])continue;
      const w=walk[p.id]??={floor:p.floor,warp:p.warp,x:p.x,z:p.z,dist:0,dir:0,at:now};
      w.stamp=now;
      const dx=p.x-w.x,dz=p.z-w.z;
      if(Math.hypot(dx,dz)>.025){
        // Measure accepted progress along the corridor, not requested inputs,
        // elapsed time, head turns or movement against a blocked tile.
        if(Math.abs(dx)>2.35 || Math.abs(dz)>1.15){w.dir=0;w.dist=0;}
        else if(Math.abs(dx)>.016){
          if(w.dir*dx<0)w.dist=0;
          w.dir=Math.sign(dx);
          w.dist+=Math.abs(dx);
        }
        w.at=now;w.x=p.x;w.z=p.z;
        continue;
      }
      if(w.dist<walkLength || now-w.at<380)continue;
      // Keep both the first heel and the final toe clear of lockers and
      // walls. Near an end wall the feet pass on the way back instead.
      const dir=p.x<2.2?1:p.x>53.8?-1:w.dir;
      const x=Math.max(dir>0?4:.8,Math.min(dir>0?55.2:52,p.x+dir*1.36));
      const z=Math.max(8.19,Math.min(10.39,p.z+(p.z<9.25?.48:-.48)));
      paths[p.floor]={owner:p.id,at:now,x,z,side:-dir};
      delete walk[p.id];
    }
  }
  function followingSteps(s,floor,now=s.tickAt){
    if(!s.afterSteps || !canFollow(s))return null;
    const path=s.afterSteps.paths[floor];
    if(!path || now<path.at)return null;
    const elapsed=now-path.at,roll=s.mystery.roll;
    const collected=roll.trace && roll.traceAt>=path.at;
    const fade=collected?1-(now-roll.traceAt)/900:roll.trace?1-(elapsed-6100)/900:1;
    if(fade<=0)return null;
    // Seven fresh prints use the last seven tread indices of the bell trail.
    const beat=6+elapsed/footInterval;
    return {...path,floor,beat,fade:Math.min(1,fade),count:Math.min(13,Math.floor(beat)+1),
      settled:beat>=12.22,targetX:path.x,targetZ:path.z+.096*path.side,targetY:.004};
  }
  function followingPace(s,id,now=s.tickAt){
    const w=s.afterSteps?.walk[id],p=s.players[id];
    if(!w || !canFollow(s) || !isFree(p) || !inHall(p) || s.afterSteps.paths[p.floor] ||
      w.floor!==p.floor || w.dist<walkLength || now-w.at>450)return null;
    return {step:Math.floor((w.dist-walkLength)/1.12),floor:p.floor,dx:-w.dir*.96,dz:p.z<9.2?.47:-.47};
  }
  // A small visibility graph around the actual lab furniture. Expand each
  // footprint by the plinth radius: two adjacent tables are not a shortcut.
  let laboratory;
  function makeLabRoute(){
    const plan=world().floors[2],lab=plan.rooms.find(r=>r.id==='science');
    const solid=plan.props.filter(p=>p.room===lab.id && p.solid && p.type!=='mannequin')
      .map(p=>[p.x-p.hw,p.z-p.hd,p.x+p.hw,p.z+p.hd]);
    const blocks=solid.map(([x,z,r,b])=>[x-.32,z-.32,r+.32,b+.32]);
    const clear=(a,b)=>!blocks.some(box=>cutsSight(a,b,...box));
    const inside=p=>p.x>=lab.x1+.4 && p.x<=lab.x2-.4 && p.z>=lab.z1+.4 && p.z<=lab.z2-.4;
    const corners=[];
    for(const [l,t,r,b] of blocks)for(const x of [l-.012,r+.012])for(const z of [t-.012,b+.012]){
      const p={x,z};
      if(inside(p) && clear(p,p))corners.push(p);
    }
    const costs=corners.map(a=>corners.map(b=>clear(a,b)?dist(a,b):Infinity));
    for(const k of costs.keys())for(const row of costs)for(const j of costs.keys())
      row[j]=Math.min(row[j],row[k]+costs[k][j]);
    const reachable=(a,p)=>!solid.some(box=>cutsSight(a,p,...box));
    function approach(a,p){
      const d=dist(a,p),amount=Math.max(0,1-.78/Math.max(.001,d));
      const end={x:a.x+(p.x-a.x)*amount,z:a.z+(p.z-a.z)*amount};
      if(inside(end)&&clear(a,end)&&reachable(end,p))return end;
      // A pupil fits between the benches. The wider plinth must stop at
      // one open end, without reaching through the bench to catch them.
      if(!inside(p)||!clear(p,p)){
        for(let i=0;i<12;i++){
          const angle=i*Math.PI/6;
          const edge={x:p.x+Math.sin(angle)*.88,z:p.z+Math.cos(angle)*.88};
          if(inside(edge)&&clear(a,edge)&&reachable(edge,p))return edge;
        }
      }
    }
    function nextPoint(a,p){
      const goal=approach(a,p);
      if(goal)return goal;
      let best=Infinity,next=a;
      const endings=corners.map(q=>{
        const end=approach(q,p);
        return end?dist(q,end):Infinity;
      });
      for(const [i,q] of corners.entries()){
        const walk=dist(a,q);
        if(walk<.001 || !clear(a,q))continue;
        for(const j of costs.keys()){
          const length=walk+costs[i][j]+endings[j];
          if(length<best){best=length;next=q;}
        }
      }
      return next;
    }
    return {nextPoint,reachable};
  }
  function placeCast(s,x,z,now){
    const g=s.science,bearing=Math.atan2(g.x-x,g.z-z);
    g.x=x;g.z=z;
    // The plinth can now occupy a disconnected visitor's saved position.
    // Prefer the space just vacated by the plinth for a safe return.
    const p=actors(s).find(q=>q.away && !q.trapped && q.floor===2 && dist(q,g)<.52);
    if(!p)return;
    const roomId=room(p);
    for(let i=0;i<16;i++){
      const a=bearing+i*Math.PI/8;
      const spot={x:x+.67*Math.sin(a),z:z+.67*Math.cos(a)};
      if(world().roomAt(2,spot.x,spot.z)?.id!==roomId ||
         !world().canStand(2,spot.x,spot.z,.23,s.washroom,now,g) ||
         !(laboratory??=makeLabRoute()).reachable(p,spot))continue;
      Object.assign(p,spot,{warp:p.warp+1});
      return;
    }
  }
  function tickCast(s,free,now,dt){
    const g=s.science,anchor=S('mannequin');
    const visitors=free.filter(p=>room(p)===anchor.room);
    g.watched=s.day===1 && !g.sealed && (g.stand || free.some(p=>looking(s,p)));
    if(s.day!==1 || g.sealed || g.watched || !visitors.length){
      if(g.due && g.watched)g.stoppedAt=now;
      g.due=0;g.strikeAt=null;g.pursuing=null;
      return;
    }
    const p=visitors.reduce((a,b)=>dist(a,g)<=dist(b,g)?a:b);
    if(!g.due){g.due=now+22000;g.nextStep=now+1400;}
    if(g.pursuing!==p.id){g.pursuing=p.id;g.strikeAt=null;}
    const elapsed=22000+now-g.due,dx=p.x-g.x,dz=p.z-g.z;
    const limit=(v,max)=>Math.max(-max,Math.min(max,v));
    const bearing=Math.atan2(dx,dz),yaw=g.yaw||0;
    const turn=Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw));
    // The glass eye moves first, then the hinged head. The shoulders
    // only follow when the neck has reached its mechanical stop.
    const body=elapsed<650?0:limit(turn-limit(turn,.30),dt*1.98);
    g.yaw=yaw+body;
    g.neck=(g.neck||0)+limit(limit(turn-body,.30)-(g.neck||0),elapsed>=200?dt*1.4:0);
    g.gaze=limit(turn-body-g.neck+.17,.19);
    if(elapsed>=200)g.bow=limit(Math.atan2(.105,dist(p,g)),.082);
    if(now>=(g.nextStep??now)){
      const waking=elapsed<5200,urgent=now>=g.due-4000;
      g.nextStep=waking?g.due-16800:now+(urgent?710:875);
      const goal=(laboratory??=makeLabRoute()).nextPoint(g,p);
      const distance=dist(g,goal),travel=Math.min(distance,dist(g,p)-.7,waking?.18:urgent?.71:.56);
      if(travel>.001){
        const k=travel/distance;
        const next={x:g.x+k*(goal.x-g.x),z:g.z+k*(goal.z-g.z)};
        if(visitors.every(other=>dist(next,other)>=.67)){
          placeCast(s,next.x,next.z,now);g.stepAt=now;
        }
      }
    }
    // An expired clock alone cannot catch someone across a bench. Reaching a
    // new victim after the deadline leaves a short final chance to turn.
    if(dist(g,p)>1.12 || !(laboratory??=makeLabRoute()).reachable(g,p)){
      g.strikeAt=null;return;
    }
    g.strikeAt??=Math.max(g.due,now+850);
    if(now<g.strikeAt)return;
    capture(s,p,now);
    const clear=q=>q?.floor!==2 || Math.hypot(q.x-anchor.targetX,q.z-anchor.targetZ)>.65;
    const empty=clear(s.bookDrop) && free.every(q=>q.trapped || clear(q));
    if(empty){
      placeCast(s,anchor.targetX,anchor.targetZ,now);
      Object.assign(g,{yaw:0,neck:0,gaze:0,bow:0});
    }
    Object.assign(g,{due:0,pursuing:null,stepAt:null,stoppedAt:null,strikeAt:null});
  }
  const inkDelay=2600,visitEnd=5400,inkDuration=visitEnd-inkDelay;
  // The visitor follows the first knock on both screens. A partner's polls
  // cannot read the inscription using a captive's last known flashlight.
  function readLockerPaper(s,p,now){
    const door=s.lockup,roll=s.mystery.roll;
    if(!Number.isFinite(door?.firstKnockAt) || door.id!==p.id || door.freedAt!=null ||
       !p.trapped || p.away || s.practice || roll.released || roll.vent)return;
    const age=now-door.firstKnockAt;
    if(age<inkDelay)return;
    const start=door.firstKnockAt+inkDelay;
    if(s.mode==='coop' && age<visitEnd)door.noteAt??=start;
    if(now-(door.noteAt??start)<inkDuration && p.lamp===false)roll.vent=true;
  }
  function loosePaper(s){
    const door=s.lockup;
    return s.mode==='coop' && !s.practice && Number.isFinite(door?.firstKnockAt) &&
      door.freedAt==null && door.noteAt==null && s.tickAt>=door.firstKnockAt+visitEnd &&
      !s.mystery.roll.released && !s.mystery.roll.vent;
  }
  function tickLocker(s,free,now){
    const door=s.lockup;
    if(!Number.isFinite(door?.firstKnockAt) || door.freedAt!=null)return;
    const age=now-door.firstKnockAt,captive=s.players[door.id];
    if(age<300 || age>=visitEnd || !captive?.trapped || captive.away)return;
    if(s.mode==='solo')return readLockerPaper(s,captive,now);
    if(door.drivenAt!=null)return;
    const cell=world().lockup,vent={x:cell.x,y:cell.eye,z:cell.z};
    for(const p of free){
      if(p.away || p.trapped || p.fitting || !p.lamp || p.floor!==cell.floor ||
         p.z<=vent.z || room(p)!==S('rescue').room)continue;
      // A reconnect can clear the away flag before the next accepted pose.
      // Require fresh aim in this encounter, even on the captive's tick.
      if(!(p.movedAt>=door.firstKnockAt && p.movedAt<=now && now-p.movedAt<=500))continue;
      const dx=vent.x-p.x,dy=vent.y-1.59,dz=vent.z-p.z,d=Math.hypot(dx,dy,dz);
      const ray=(Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz)*Math.cos(p.pitch)+dy*Math.sin(p.pitch);
      if(d>6.3 || !(ray>=.972*d) || blockedReach(world().floors[cell.floor],p,vent,1.59,'rescue'))continue;
      door.drivenAt=now;
      return;
    }
  }
  function tick(s,now) {
    const dt=Math.max(0,Math.min((now-s.tickAt)/1000,.5));
    s.tickAt=now;
    if(s.phase!=='active') {s.music.cue=null;return;}
    mystery().tick(s,now);
    // Disconnected seats keep their inventory and can return for a rescue.
    // Their last pose cannot start a hazard, shield a partner or take a hit.
    const free=actors(s).filter(isFree);
    tickBell(s,free,now);
    if(s.day===2)tickAfterSteps(s,free,now);
    tickCast(s,free,now,dt);
    tickLocker(s,free,now);
    if(s.day!==2 || s.phase!=='active' || !s.music.startedAt || s.music.sealed) {s.music.cue=null;return;}
    const inMusic=free.filter(p=>!p.trapped && room(p)===S('piano').room);
    const music=s.music;
    if(music.steadyBy && music.steadyBy!=='stand') {
      const holder=s.players[music.steadyBy];
      const t=S('metronome');
      // The stand point is on the opposite side of the table for some players.
      if(!isFree(holder) || room(holder)!==t.room ||
        Math.hypot(holder.x-t.targetX,holder.z-t.targetZ)>interactionRange) music.steadyBy=null;
    }
    while(music.due && now>=music.due) {
      if(music.round===4) {
        const first=free.find(p=>p.id===music.playerStarted);
        capture(s,inMusic.find(p=>p.id!==music.steadyBy) || inMusic[0] || first || free[0],now);
        resetMusic(s); return;
      }
      music.round++;
      music.lastKey=null;
      music.due+=rounds[music.round-1];
      addLog(s,music.progress===3?'건반은 잠잠한데 시계가 한 바퀴 더 돌았다.':'피아노가 더 빠르게 '+music.round+'회차 연주를 시작했다.');
    }
    if(now<music.hushUntil || music.progress===3){checkCue(s);return;}
    const guard=free.find(p=>!nearby(p,S('piano')) && shinesOn(p,music.shadow,2,8,.94));
    if(!guard)music.guardSince=0;
    else if(guard.id!==music.guardBy || !music.guardSince)music.guardSince=now;
    music.guardBy=guard?.id ?? null;
    checkCue(s);
    const held=Boolean(guard || music.steadyBy);
    const roundIndex=music.round-1;
    const advance=held ? -.15 : shadowAdvancePerRound[roundIndex]*1000/rounds[roundIndex];
    // An unattended shadow waits at the threshold. The four-play deadline
    // still runs, but walking back through the other door isn't a capture.
    const ceiling=inMusic.length?1:shadowThreshold;
    const progress=Math.max(0,Math.min(ceiling,music.shadow.progress+dt*advance));
    music.shadow=shadowPosition(S(music.door),progress);music.shadow.held=held;
    if(progress>=1 && inMusic.length) {
      capture(s,inMusic[0],now);resetMusic(s);
    }
  }
  // Read the sheet by hitting its paper, rather than its neighbour's broad
  // grip cone. A reading must never start the four-performance clock.
  function aimedSlip(p){
    if(p.floor!==2)return;
    const dz=Math.cos(p.yaw)*Math.cos(p.pitch);
    for(const mount of world().musicPulls){
      if(dz*mount.face>=-.025)continue;
      const n=mount.note,d=(n.z-p.z)/dz;
      if(d<=0 || d>interactionRange)continue;
      if(Math.abs(p.x+Math.sin(p.yaw)*Math.cos(p.pitch)*d-n.x)>.163 ||
         Math.abs(1.59+Math.sin(p.pitch)*d-n.y)>.184)continue;
      if(!blockedReach(world().floors[2],p,n,1.59,'pullNote'))return mount;
    }
  }
  const sharedTargets=['book','rescue','exit','east1','east2','give','washKnock','washEntry'];
  const dayTargets={
    1:[...sharedTargets,'mannequin'],
    2:[...sharedTargets,'musicDoor','musicRearDoor','piano','metronome']
  };
  function context(s,id,pose) {
    const original=s.players[id];
    if(!original || original.away || s.phase!=='active') return {target:null,kind:'',label:''};
    const p=pose ? {...original,...pose} : original;
    const result=(target,label,kind='use')=>({target,label,kind});
    if(original.trapped) return result('knock',s.mode==='solo' ? '철문 두드리기 ('+original.knocks+'/3)' : '동료에게 노크 신호 보내기');
    // A locked door can be opened for a missing partner before they reconnect.
    const other=actors(s).find(q=>q.id!==id);
    let key=null,best=-Infinity;
    for(const candidate of dayTargets[s.day]){
      if((candidate==='east1' && (s.practice || s.eastOpen)) || (candidate==='east2' && s.eastOpen)
        || (candidate==='rescue' && !other?.trapped)
        || (candidate==='give' && (!isFree(other) || s.book!==id)))continue;
      const spot=candidate==='book'?s.bookDrop:candidate==='give'?other:candidate==='washEntry'?world().washEntry.target(p,s.washroom):S(candidate);
      const score=targetScore(s,p,candidate,spot);
      if(score>best){key=candidate;best=score;}
    }
    for(const clue of mystery().targets(s,p)){
      const score=targetScore(s,p,clue,S(clue));
      if(score>best){key=clue;best=score;}
    }
    if(!s.mystery.roll.trace && inHall(p)){
      const mark=s.day===2?followingSteps(s,p.floor):s.bell && s.tickAt>=s.bell.endAt && dismissalTrail(s,p.floor);
      if(mark && (s.day===2?mark.settled:mark.stoppedAt==null)){
        const score=targetScore(s,p,'wetTrace',mark);
        if(score>best){key='wetTrace';best=score;}
      }
    }
    const light=world().lightSwitches[room(p)];
    if(light && targetScore(s,p,light.id,light)>best) {
      return result(light.id,light.name+' 조명 '+(s.lights?.[light.room]?'끄기':'켜기'));
    }
    const wash=washTarget(s,p);
    if(wash && wash.score>best)return result(wash.target,wash.label);
    if(s.day===2 && (key==='musicDoor'||key==='musicRearDoor'||!key) && aimedSlip(p))key='pullNote';
    const clueLabel=mystery().label(s,key,p);
    if(key==='mirrorCode' && mystery().canWipe(s,p))return result(key,clueLabel,'wipe');
    if(clueLabel)return result(key,clueLabel,key==='rollMirror' && mystery().rollReady(s,p)?'roll':'use');
    if(key==='washEntry')return result(key,s.washroom?.entryOpen===false?'미닫이문 열기':'미닫이문 닫기');
    if(key==='book')return result(key,'괴담 수첩 줍기');
    if(key==='east1')return result(key,world().eastLatch.ready(s)?'느슨해진 빗장 풀기':'비상계단 사슬 당겨 보기');
    if(key==='give')return result(key,'동료에게 수첩 건네기');
    if(key==='mannequin' && canFit(s))return result(key,'심장 뒷면에 황동 핀 끼우기','fitting');
    if(key==='metronome'){
      const m=s.music;
      if(!m.startedAt || m.sealed || m.progress===3)return result(key,'멈춘 메트로놈 살펴보기');
      if(m.steadyBy==='stand')return result(key,'고정된 추 확인하기');
      if(m.steadyBy)return result(key,m.steadyBy===id?'메트로놈 놓기':'동료가 잡은 추 살펴보기');
      return result(key,s.mode==='solo'?'메트로놈 추 고정하기':'메트로놈 추 붙잡기');
    }
    if(!key)return result(null,'','');
    const handleLabel=s.music.sealed?'음악실 문 살피기':s.music.startedAt?'음악실 문틈 살피기':
      !s.book || (s.mode==='coop' && !isFree(other))?'음악실 문고리 살피기':'문고리 잡고 연주 시작';
    const labels={musicDoor:handleLabel,musicRearDoor:handleLabel,east2:'비상계단 빗장 풀기',washKnock:'문 두드리기',
      rescue:'가운데 철문을 열어 동료 구출하기',
      exit:(s.science.sealed && s.music.sealed)?'현관문 열고 탈출하기':'현관 봉인 확인',
      mannequin:s.science.sealed?'봉인된 모형 살펴보기':s.mode==='solo' && !s.science.stand?'손전등 받침대 설치':!s.science.installed?'빈 가슴 살피기':(s.items.cloth?'하얀 천 덮어 봉인하기':'인체모형 살피기'),
      piano:s.music.sealed?'봉인된 피아노 살펴보기':s.music.progress===3?(mystery().missingSeal(s)?'뚜껑의 도장 자국 살피기':'뚜껑 위 부적 살펴보기'):'피아노 건반 살펴보기'};
    if(key==='piano' && !s.music.sealed && s.music.startedAt && s.music.progress===3 && !mystery().missingSeal(s))
      return result(key,labels[key],'seal');
    return result(key,labels[key] || '',key==='piano' && !s.music.sealed && s.music.progress<3 && s.music.startedAt?'piano':'use');
  }
  // Capture drops the book. The same thought must still reach the HUD.
  function lockerThought(s){
    if(loosePaper(s))return '통풍구에 종이가 걸려 있다. 철문을 한 번 더 두드리면 떨어질까?';
    const door=s.lockup;
    if(Number.isFinite(door?.noteAt) && door.noteAt>=door.firstKnockAt+visitEnd &&
       s.tickAt<door.noteAt+inkDuration && !s.mystery.roll.vent)
      return '쪽지가 떨어졌다. 빛이 닿는 곳부터 글씨가 지워진다.';
    return s.mode==='solo'?'아까처럼 세 번 두드리면 이 빗장도 열릴까?':'철문을 두드리면 동료에게 닿을까? 틈으로 손전등 불빛도 샌다.';
  }
  function lastRollPending(s){
    const roll=s.mystery.roll;
    return s.music.sealed && !s.practice && !roll.released && roll.letters.every(Boolean);
  }
  function objective(s,id) {
    if(s.phase==='waiting')return '동료가 접속하기를 기다리고 있습니다.';
    if(s.phase==='won')return '구교사에서 탈출했습니다.';
    if(s.phase==='lost')return '탐사가 끝났습니다.';
    if(s.players[id]?.trapped)return '2-B 사물함 안이다. '+lockerThought(s);
    if(actors(s).some(p=>p.trapped))return '동료가 2-B 폐교실에 갇혔다. 창가에서 철문이 울린다.';
    if(lastRollPending(s))return '현관이 열렸다. 2층 거울에서 아직 출석을 부른다.';
    if(s.science.sealed && s.music.sealed)return s.mode==='solo'?'봉인이 끝났습니다. 밖으로 나가세요.':'봉인이 끝났습니다. 동료와 함께 밖으로 나가세요.';
    const c=s.mystery;
    if(c.bookFound && !s.book)return bookLocation(s);
    if(s.practice)return '음악실 봉인 연습 중';
    if(s.book && s.book!==id)return '동료가 수첩을 들고 있다.';
    if(s.book===id){
      if(s.day===2){
        if(s.music.progress===3)return '건반이 멎은 뒤에도 시계는 간다.';
        if(s.music.startedAt)return '네 번째 연주의 끝에서 기록이 끊겼다.';
        if(c.chalkNotes.length===2 && c.mirrorNote)return '악보의 빈칸이 모두 채워졌다.';
        if(c.chalkNotes.length===2)return '악보 끝에 물자국이 남았다.';
        if(c.mirrorNote)return '악보 앞 두 칸에서 분필 가루가 묻어난다.';
        return '찢긴 악보에 세 칸이 비어 있다.';
      }
      if(c.threadRead && !s.items.cloth && room(s.players[id])==='restroom')return mystery().fibers[c.ragSpot].memory;
      if(s.science.installed)return '어깨에 걸린 흰 실밥이 떨린다.';
      if(s.items.heart && c.chestPin && c.stubDriver)return '두 공구에 같은 색 물감이 묻었다.';
      if(s.items.heart)return '심장 뒷면의 파란 선이 끊겨 있다.';
      if(c.cabinetOpen)return '유리문 안쪽에서 맥박이 들린다.';
      if(c.keyTaken)return '열쇠 꼬리표에 약병이 찍혀 있다.';
      if(c.keyRevealed)return '문 밑에서 쇳소리가 났다.';
      if(c.mirrorRead)return '유리에 번진 손자국이 자꾸 떠오른다.';
      if(c.deskRead)return '쪽지에 지워진 번호 이야기가 있다.';
      if(c.broadcastRead)return '일지의 반납란에 지운 흔적이 있다.';
      return '수첩 첫 장에 당번 이름이 적혀 있다.';
    }
    return '단서를 찾아 괴담의 규칙을 파악하세요.';
  }
  // Fragments on the page are evidence. Keep the deduction behind the
  // reader's second request, even if the cleaning log was picked up early.
  const cleaningLog={
    ragRack:'대걸레를 세워 두었다. 마른 자루에 하얀 실이 한 올 감겨 있었다.',
    ragStall1:'칸 안에서 세면대 물소리가 귀 바로 옆에서 난다. 무릎에 흰 보풀이 묻었다.',
    ragStall2:'양옆에서 동시에 빗장 소리가 났다. 발밑에 고인 물에 흰 실밥이 떠다녔다.'
  };
  const clothTraces={
    ragRack:'흰 천이 대걸레 자루에 걸렸다면 청소 도구를 세워 둔 바닥부터 살펴볼까?',
    ragStall1:'문을 닫고도 세면대 물소리가 바로 옆이라면, 가장 가까운 칸 아닐까?',
    ragStall2:'양옆에 문이 달린 칸은 하나뿐이다. 물이 고인 바닥부터 살펴볼까?'
  };
  function firstNight(s,c,filed){
    const entries=['첫째 밤'];
    const {deskMemo,broadcastLog}=mystery().papers;
    const tag=mystery().keyRecord(s);
    const held=[s.items.cloth&&'흰 천',c.keyTaken&&!c.cabinetOpen&&'03번 열쇠',
      s.items.heart&&!s.science.installed&&'심장 모형',c.stubDriver&&'일자드라이버',
      c.chestPin&&!s.science.installed&&'황동 핀'].filter(Boolean);
    if(held.length)entries.push('소지품　'+held.join(' · '));
    if(s.items.cloth)entries.push('흰 천의 자수　피아노 옆에 붉은 꽃무늬가 있다. 한가운데가 지그재그로 갈라졌다.');
    if(s.science.installed)entries.push('가슴을 닫자 모형의 어깨에 걸린 흰 실밥이 떨렸다.');
    else if(s.items.heart){
      entries.push('심장 뒷면　둥근 금속판 한쪽에 파란 물감이 말라붙었다. 가운데 구멍에서 자국이 뚝 끊긴다.');
      if(c.chestPin && c.stubDriver)entries.push('황동 핀의 둥근 머리에도 파란 금이 있다. 금속판에 남은 선과 굵기가 같다.');
      if(c.cabinetOpen && (!c.chestPin || !c.stubDriver)){
        entries.push('교구 대출표　'+mystery().loanCard(s).note);
        if(tag && !c.broadcastRead)entries.push('03번 열쇠 꼬리표　'+tag.reference+'　공구를 빌려 간 사람도 거기 적혀 있을까?');
      }
    }
    else if(c.cabinetOpen)entries.push('열린 약품장　유리문 안쪽에서 맥박이 더 크게 들린다.');
    else if(tag)entries.push(c.broadcastRead?'열쇠 꼬리표　약병 그림이 숙직 일지의 도장과 꼭 맞는다.':'열쇠 꼬리표　약병 그림 아래 '+tag.reference);
    else if(c.keyRevealed)entries.push('답이 두 번 들렸다. 문 바로 아래 타일에 무언가 떨어졌다.');
    if(!c.deskRead && !c.keyRevealed && !c.keyTaken)entries.push('','1-A 청소 당번 · 김서윤',
      '「내 자리엔 늘 분필 가루가 날린다. 오늘은 복도 창에 누가 얼굴을 붙이고 있어서 쪽지를 반으로 접어 책상 위에 놓았다.」');
    const door=c.keyTaken?filed:entries;
    if(c.deskRead){
      door.push('','1-A 당번 쪽지 · 김서윤','「'+deskMemo.text+'」','「'+deskMemo.margin+'」');
      if(!s.items.cloth)entries.push('','청소 일지　'+cleaningLog[c.ragSpot]);
      if(c.paneRead)(s.items.cloth?filed:entries).push('','1-A 복도 창에 남은 그림',
        s.items.cloth?'세 줄의 물자국 옆에 그려진 흰 천을 찾았다.':mystery().paneTrace(s));
    }else if(c.keyTaken && !c.threadRead && !s.items.cloth){
      // A mirror-first search can bypass the cleaning log entirely.
      entries.push('','열쇠가 떨어진 자리　이빨에 걸린 흰 실밥이 끊어졌다. 다른 쪽 끝은 아직 타일에 붙어 있다.');
    }
    if(c.threadRead){
      const fiber=mystery().fibers[c.ragSpot];
      (s.items.cloth?filed:entries).push('','열쇠가 떨어진 자리 · 젖은 실밥',fiber.note,fiber.margin);
    }
    if(c.mirrorRead)door.push('','거울에 맺힌 글씨　「03번 칸 · 문 아래」'+(c.deskRead?'':'　〈1-A 청소 당번〉'));
    if(c.mirrorRead && c.glassReplies)door.push('유리 안쪽의 손이 멎자 작은 손자국이 뒤늦게 번졌다. 박자가 달랐다.');
    if(c.keyTaken && (c.deskRead || c.mirrorRead))filed.push('','내가 들은 소리　황동 고리가 세 번 울렸다. 안에서 두 번 답한 뒤에야 열쇠가 타일 위로 떨어졌다.');
    if(c.clockRead || c.keyTaken){
      const past=s.bell && s.tickAt>=s.bell.endAt;
      (past?filed:entries).push('',tag?'하교 방송 · '+(c.clockRead?'괘종시계와 ':'')+'03번 열쇠 꼬리표 뒷면':'하교 방송 · 오후 4시 44분',
        tag?tag.backNote:'시계 밑에 새긴 글씨　'+mystery().clockWarning);
    }
    if(c.broadcastRead){
      (s.items.heart?filed:entries).push('','숙직 일지에 눌린 글씨',broadcastLog.text,broadcastLog.margin);
      (c.chestPin && c.stubDriver?filed:entries).push('','공구 대출 기록',...broadcastLog.loans);
    }
    if(s.items.heart || c.broadcastRead || s.science.stand || c.chestPin)entries.push('','모형 그림 옆의 낙서',
      '「유리눈에 동그란 불빛이 맺혀 있을 땐 조용했다. 불빛이 바닥으로 떨어지자 받침대가 한 뼘 가까워졌다.」');
    return entries.join('\n');
  }
  function scoreMarks({chalkNotes:chalk,mirrorNote:last}){
    return [chalk[0]||'□',chalk[1]||'□',last||'□'].join('　·　');
  }
  function scoreLine(s,id){
    return s.book===id && s.day===2?'찢긴 악보　'+scoreMarks(s.mystery):'';
  }
  const hauntedDoor=m=>m.door==='musicRearDoor'?'뒷문':'앞문';
  function secondNight(s,c,id,filed){
    const m=s.music, chalk=c.chalkNotes,last=c.mirrorNote;
    // Give the three marks their own line next to the seal on small screens.
    const entries=[m.sealed?'둘째 밤':'둘째 밤 · 찢긴 악보'],scorePage=m.sealed?filed:entries;
    if(m.sealed)filed.push('찢긴 악보');
    scorePage.push(scoreMarks(c));
    const pa=c.pa;
    if(pa)(m.sealed || pa.usedAt!=null?filed:entries).push(pa.usedAt!=null?
      '방송실　틀린 음을 한 번 삼킨 뒤 퓨즈가 끊어졌다.':
      !pa.mask?'방송실　바늘이 전부 왼쪽으로 누웠다. 잘못 친 음 하나쯤은 들리지 않을 거야.':
      m.startedAt?'방송실　첫 음이 울린 뒤로는 스위치가 꼼짝도 하지 않는다.':
      '방송실　「하나만 내렸는데 옆 바늘도 움직였다. 그날 모든 회선이 잠잠해졌을 때 그 애가 문밖을 지나갔다.」');
    if(lastRollPending(s))entries.push('현관 빗장이 풀렸다. 피아노가 멎은 뒤에도 거울 속 아이는 손을 들고 있다.');
    else if(m.sealed)entries.push('아래층 현관에서 빗장이 풀리는 소리가 났다.');
    else if(m.progress===3)entries.push('건반은 잠잠해졌는데 시계는 간다. 뚜껑에 붉은 도장 자국이 번진다.');
    else if(m.startedAt){
      entries.push('네 번째 연주의 마지막 음. 거기서 기록이 끊겼다.');
      if(supportsPianist(m,id))entries.push('건반의 떨림이 잦아들었다.');
      else if(m.steadyBy===id)entries.push('내 손안에서 추가 떤다. 짝의 손끝에선 건반이 잠잠하다.');
      else if(s.mode==='coop' && m.guardBy===id)entries.push(hauntedDoor(m)+' 너머의 얼굴이 불빛 안에서 멈췄다. 짝이 짚은 건반도 더는 떨리지 않는다.');
      else if(m.guardBy===id)entries.push('내 불빛 안에서 고리가 멎어도 창가의 추는 계속 흔들렸다.');
      else if(s.mode==='solo')entries.push('피아노 옆 창가에서 추가 흔들릴 때마다 건반이 손끝을 밀어낸다.');
      else entries.push(hauntedDoor(m)+' 틈에서 그 애가 눈을 깜박인다. 창가의 추도, 건반도 한 박자씩 같이 떤다.');
    }
    if(c.pullRead)scorePage.push('','문고리 옆 연습 쪽지',mystery().pullWarning,mystery().pullLead(s));
    if(s.practice)entries.push('','연습용 덧글','문고리를 잡고 메트로놈의 추를 고정한다. 세 음을 순서대로 누른 뒤 뚜껑에 부적을 붙인다. 건반은 숫자 1~7, 인장은 부적 뒷면 그림 순서로 누른다.');
    else{
      if(s.items.cloth){
        const log=c.sealLeft && c.sealRight?filed:entries;
        log.push('','흰 천의 자수',c.sealRight?
          '피아노 옆에 갈라진 붉은 꽃. 방송 원고에 찍힌 반쪽 도장과 꽃잎 모양이 같다.':
          '피아노 옆에 수놓은 붉은 꽃이 반으로 갈라졌다. 방송 원고에도 이런 꽃도장을 썼을까?');
      }
      scorePage.push('','악보에 남은 흔적',
        chalk.length?'칠판에 적혀 있던 두 음　'+chalk.join(' · '):'앞의 두 칸에 분필 가루가 묻었다. 「음악실 칠판을 다 지우고 돌아서면 또 쓰는 소리가 나.」',
        ...(chalk.length&&!last?['칠판 한구석에 그린 수도꼭지. 물방울이 떨어질 자리에 조그만 거울이 있다.']:[]),
        last?'거울에 맺힌 셋째 음　'+last+(chalk.length?'':'　그 옆에 칠판 그림이 있다.'):'마지막 칸만 물에 번졌다. 「화장실 거울에 내가 남긴 건 번호뿐이었는데.」');
      if(c.sealFit)entries.push('','찢긴 부적　2-B 책상과 숙직실에서 주운 두 조각. '+mystery().sealRecord(s).lead);
      else if(c.sealRight && c.sealLeft)scorePage.push('','두 조각 사이로 붉은 인장이 이어졌다. 종이 뒷면에서 피아노 그림이 비친다.');
      else if(c.sealRight)entries.push('','오른쪽 조각　날짜 밑의 「2-B」와 연필로 쓴 「판자로 막은 창」. 접힌 틈에서 나뭇가루가 떨어진다.');
      else if(c.sealLeft)entries.push('','왼쪽 조각　「마지막 교내 방송」. 숙직 선생님의 서명이 찢어진 자리에서 끊긴다.');
      else entries.push('','악보 뒷면　「숙직 선생님께. 마지막 교내 방송 때, 제 이름을 부른 건 선생님이셨어요?」 날짜 위에 붉은 도장이 반만 찍혔다.');
      if(!m.startedAt && !c.pullRead)entries.push('','문고리 그림 옆의 경고','「문은 벌써 열려 있었어. 그런데 왜 그 고리에 손을 댔을까.」',
        '같은 곡을 네 번 적었다. 네 번째 곡의 마지막 마디에서 종이가 찢어졌다.');
      if(c.deskRead || c.broadcastRead){
        filed.push('첫째 밤의 기록');
        if(c.deskRead)filed.push('서윤이의 당번 쪽지. 종이 한쪽이 아직도 축축하다.');
        if(c.broadcastRead)filed.push('숙직 일지의 먹지에 마이크 받침 자국이 둥글게 남아 있다.');
      }
    }
    return entries.join('\n');
  }
  function bookLocation(s){
    if(s.players[s.book]?.away)return '수첩을 든 동료와 연락이 끊겼다. 다시 연결되면 건네받을 수 있다.';
    if(s.book)return '수첩은 동료가 들고 있다. 곁에서 건네받을 수 있다.';
    const drop=s.bookDrop;
    if(!drop || drop.id)return '현관 벤치에 낡은 수첩이 놓여 있었다.';
    const w=world(),room=w.roomAt(drop.floor,drop.x,drop.z);
    const line=(room?.name||drop.floor+'층')+' 바닥에 수첩을 떨어뜨렸다.';
    if(room?.id!=='corridor'+drop.floor)return line;
    const plan=w.floors[drop.floor];
    let door,best=Infinity;
    for(const d of plan.doors){
      const distance=Math.hypot(d.x-drop.x,d.z-drop.z);
      if(distance<best){best=distance;door=d;}
    }
    if(!door)return line;
    const landmark=door.name+(door.role==='front'?' 앞문':door.role==='back'?' 뒷문':' 입구');
    // Facing the doorway from the hall, right reverses at the south entrance.
    const side=(drop.x-door.x)*door.normalZ,depth=Math.abs(drop.z-door.z);
    const byWindow=plan.windows.some(p=>p.kind==='yard' && Math.abs(p.x-drop.x)<=p.width/2);
    if(Math.abs(side)<=door.width/2){
      const place=depth<1.25?' 바로 앞 바닥을':depth<2.5?'에서 복도 한가운데를':byWindow?' 맞은편 창가를':' 맞은편 바닥을';
      return line+'\n'+landmark+place+' 비춰 보자.';
    }
    const facing=landmark+(door.role==='only'?'를':'을')+' 마주 보면 '+(side>0?'오른쪽':'왼쪽')+'이다.';
    const lane=depth<1.25?'문 쪽':depth<2.5?'복도 가운데':byWindow?'창가':'복도 건너편';
    return line+'\n복도에서 '+facing+' '+lane+' 바닥을 비춰 보자.';
  }
  function journalPages(s,id){
    if(s.book!==id)return {current:bookLocation(s),archive:''};
    const filed=[];
    const current=s.day===1?firstNight(s,s.mystery,filed):secondNight(s,s.mystery,id,filed);
    let optional=mystery().rollNotes(s);
    if(optional && s.mystery.roll.released){filed.push('',optional);optional='';}
    return {current,optional,archive:filed.join('\n').trim()};
  }
  function notes(s,id){
    const {current,optional,archive}=journalPages(s,id);
    return [current,optional,archive].filter(Boolean).join('\n\n');
  }
  // Both readings come from the same branch, using only the book holder's
  // evidence. Never consult the answer key, even when the reader asks twice.
  function reflection(s,id,more=false){
    if(s.book!==id || s.practice || s.phase!=='active')return '';
    const c=s.mystery,m=s.music,p=s.players[id];
    if(!p || p.away)return '';
    const here=room(p), hint=(thought,detail)=>more?detail:thought;
    const dark=place=>here===place && !p.lamp && !s.lights[place];
    if(p.trapped)return hint(lockerThought(s),'철문에 귀를 대니 빗장 쪽에서 쇳소리가 난다.');
    function mirrorQuestion(){
      if(!s.washroom.taps.some(Boolean))return hint(
        s.day===1?'서윤이는 수도가 샌다고 했다. 화장실 거울에 김이 서리던 날에도 물이 흐르고 있었을까?':
          '악보 끝에 번진 물자국. 화장실 수도에서 물이 흐를 때 거울엔 뭐가 보일까?',
        '세면대 위 유리는 마르면 아무것도 안 보인다. 물이 흐르는 동안엔 어떨까?');
      if(s.lights.restroom)return hint(
        '거울에 길게 비친 형광등이 획을 가린다. 벽 스위치로 불빛을 걷어 내면 글씨도 사라질까?',
        '형광등은 유리 전체에 비친다. 손전등처럼 좁은 빛만 남으면 획이 구별될까?');
      if(!p.lamp)return hint(
        '물소리는 들리는데 획이 보이지 않는다. 손전등 불빛 한 줄기면 충분할까?',
        '천장 불은 유리 전체에 비친다. 손전등이라면 세면대 위의 작은 자국만 비출 수 있다.');
      return s.day===1?hint(
        '김 너머로 붉은 획이 어른거린다. 거울 가까이에서 보면 글자로 읽힐까?',
        '세면대 앞에서 거울을 똑바로 보면 획이 겹친다. 칸을 가리키는 숫자 같다.'):
        hint((c.mirrorRead?'어제 번호가 있던 거울에 다른 자국이 비친다.':'물에 번진 악보처럼 거울에도 자국이 번진다.')+' 김 아래에 뭐가 있을까?',
          s.washroom.cleared?'손끝이 스친 자리마다 붉은 획이 이어진다. 아직 뿌연 틈에 나머지가 숨어 있을까?':
            '유리 위에 누가 손끝으로 김을 걷어 낸 자국이 있다. 그 자리에만 붉은색이 비친다.');
    }
    if(s.day===1){
      if(['warning','ring'].includes(bellPhase(s)))return hint(
        '열쇠 꼬리표에 적힌 두 겹의 발소리. 왜 복도에서만 들렸을까?',
        '종이 울리는 동안 내가 한 발을 떼면 뒤에서도 한 발. 내가 멈추면 그쪽도 멈출까?');
      if(!c.deskRead && !c.mirrorRead && !c.keyRevealed && !c.keyTaken)return hint(
        '분필 가루가 날리고 복도 창에 붙은 얼굴까지 보이는 자리. 1-A의 어느 쪽일까?',
        '칠판 가까이에서 복도 창을 등진 자리라면, 접힌 종이 모서리가 불빛에 도드라질 텐데.');
      if(!c.keyRevealed && !c.keyTaken){
        if(c.responseAt){
          const replied=s.tickAt>=c.responseAt-world().washroom.replyLead[1];
          return hint(replied?'두 번 답했는데도 안쪽에서 뭔가 끌린다. 가만히 있으면 더 들릴까?':
            '이쪽 고리는 멎었다. 가만히 있으면 저쪽 소리가 들릴까?',
            '아직 문틈에 그림자가 있다. 발소리나 불빛에 놀라서 달아나지는 않을까?');
        }
        if(c.knockBy && c.knockBy!==id)return hint(
          '동료가 먼저 두드렸다. 처음 고리를 잡은 손에만 반응하는 걸까?',
          '동료 쪽에서만 고리 소리가 난다. 형광등 불빛이 새면 그 소리마저 끊길까?');
        if(c.knocks)return hint(
          '지금까지 '+c.knocks+'번 울렸다. 고리가 돌아올 때마다 안쪽의 칼금이 빛난다.',
          '아직 어두운 금이 남았다. 전부 빛나면 문 안에서도 대답이 올까?');
        if(!c.mirrorRead){
          if(here==='class1a' && !c.paneRead && !s.items.cloth)return hint(
            '서윤이가 수도 얘기를 적던 책상. 등 뒤 복도 창에 붙어 있던 얼굴은 어디로 갔을까?',
            c.paneAt==null?'쪽지를 접던 자리에서 돌아보면 유리에 뭐가 남아 있을까?':
              '얼굴이 사라진 뒤 유리에 남은 물기. 손전등이 비치면 그 사이에 뭔가 보일 것 같다.');
          if(here==='broadcast' && !c.broadcastRead)return hint(
            '서윤이는 숙직실에서 열쇠를 빌렸다고 했다. 밤에 방송을 맡은 선생님이 그 일을 적어 뒀을까?',
            '마이크 곁에 펼친 일지라면 열쇠를 빌린 사람의 이름이 남아 있을지도 모른다.');
          return mirrorQuestion();
        }
        if(here!=='restroom' || !nearby(p,S('washKnock')))return hint(
          '거울에 떠오른 03번. 빛이 닿지 않을 때 그 칸의 황동 고리는 어떤 소리를 낼까?',
          c.glassReplies?'형광등도 손전등도 닿지 않는 문틈이라면? 거울 속 손이 세 번 움직이고 멎자 반대편에서 답이 왔었다.':
            '형광등도 손전등도 닿지 않는 문틈이라면? 거울에는 번호가 적혀 있었다. 문고리엔 어떤 자국이 있을까?');
        if(s.lights.restroom || p.lamp)return hint(
          '03번 칸 문틈으로 빛이 샌다. '+(s.lights.restroom?'형광등 불빛에 놀란 걸까?':'지금 남은 빛은 내 손에서 나오는 걸까?'),
          '형광등과 손전등 중 하나만 켜져 있어도 문 아래엔 그림자가 진다. 캄캄할 때도 그럴까?');
        return hint('03번 문 앞이다. 황동 고리에 남은 칼금은 무슨 박자일까?',
          '칼금 사이의 간격이 일정하다. 고리가 울릴 때마다 하나씩 짚어 볼까?');
      }
      if(!c.keyTaken)return hint(
        '타일을 긁던 소리가 멎었다. 문 아래로 뭐가 미끄러져 나왔지?',
        '이젠 불빛을 돌려도 되겠지. 03번 문틈에서 미끄러져 나온 쇠붙이라면 바닥에서 반짝일 텐데.');
      const slip=mystery().loanSlip(s,id);
      const localTool=here==='science'&&!c.chestPin?'chestPin':here==='art'&&!c.stubDriver?'stubDriver':'';
      const focus=slip?.mine || (localTool===slip?.peer?'':localTool);
      if(!s.items.cloth && (here==='restroom' || (s.items.heart && (s.science.installed || !focus))))return hint(
        !c.deskRead?'열쇠를 주운 타일에 붙은 흰 실밥. 화장실 어디에서 풀려 나온 걸까?':
          c.paneRead?'복도 창의 흰 천 그림. 그 옆에 그려진 모양을 화장실 어디서 봤더라?':
            '청소 일지에 적힌 하얀 올. 서윤이가 화장실 어디를 닦다가 흘렸을까?',
        dark('restroom')?'고리 소리는 벌써 멎었다. 이제 손전등 불빛이 타일에 닿아도 괜찮지 않을까?':clothTraces[c.ragSpot]);
      if(!s.items.heart){
        if(c.cabinetOpen)return hint(mystery().cabinetMoving(s)?
          '유리문 안에서 받침이 움직인다. 저 위에서 맥박이 뛰는 걸까?':
          '자물쇠는 풀렸는데 맥박은 여전하다. 받침 위에 뭐가 남았을까?',
          '열린 약품장 안에서 받침이 다 나오면 맥박이 뛰는 물건에 손이 닿을 것 같다.');
        if(here==='infirmary')return hint('이 방에도 열쇠에 새긴 약병과 짝이 맞는 표시가 있을까?',
          '침대 너머 유리문에 붙은 표. 열쇠 꼬리표와 같은 번호가 적혀 있을까?');
        return c.broadcastRead?hint('흰 커튼 뒤의 빈 침대와 약병 도장. 학교에서 아픈 아이들이 쉬던 곳일까?',
          '보건실 침대 곁에도 유리문이 있다면, 일지에 적힌 맥박 소리가 그 안에서 들릴까?'):
          hint('열쇠에 새긴 약병 그림. 학교에서 약을 잠가 두는 곳은 어디였지?',
            '침대가 있는 방에 약을 보관했다. 「숙직 일지 참조」라면 방송대에 남은 기록과도 맞춰 볼 수 있겠다.');
      }
      if(s.science.installed)return hint('가슴을 닫아도 눈이 움직인다. 어깨에 걸린 하얀 실밥을 어디서 봤더라?',
        s.mode==='coop'&&!pinSupported(s,id)?'짝이 손전등으로 눈을 붙들어 주면 흰 천을 펼칠 틈이 생길까?':
          '화장실에서 챙긴 흰 천의 올과 같다. 불빛에 눈이 멎은 사이 천으로 가려 주면 어떨까?');
      if(slip?.peer && (c.chestPin || c.stubDriver))return hint(
        '남은 공구 쪽지는 동료가 가져갔다. 모형은 누가 지켜보고 있지?',
        '과학실 모형의 유리눈에 불빛이 비치면 받침대가 멈춘다고 했다. 동료가 오는 동안 눈을 떼도 될까?');
      if(!c.chestPin && (focus==='chestPin' || slip?.peer==='stubDriver' || c.stubDriver))return hint(
        '해골 표본을 옮긴 날 황동 핀이 사라졌다. 표본을 내려놓은 자리에 떨어졌을까?',
        dark('science')?'실험대 위가 어둡다. 손전등에 황동은 유리 기구와 다른 색으로 비치겠지.':
          '과학실 복도 쪽 실험대. 유리 기구 사이에서 황동만 다른 색으로 빛날 텐데.');
      if(!c.stubDriver)return hint(
        '심장 뒷면의 파란 물감. 이젤을 수리한 사람이 쓴 공구에도 같은 색이 묻었을까?',
        dark('art')?'작업대 위가 어둡다. 손전등 불빛이라면 물감 사이에 묻힌 금속도 반짝일 텐데.':
          '미술실 창가 작업대에 말라붙은 물감 사이로 납작한 날이 반짝일지도 모른다.');
      if(s.mode==='solo' && !s.science.stand)return hint(
        '모형을 만지려면 두 손이 다 필요하다. 손전등을 어디에 기대 둘 수 없을까?',
        '모형 앞 받침대라면 예비 손전등을 고정해도 얼굴에 빛이 닿을 것 같다.');
      if(s.mode==='coop' && !pinSupported(s,id))return hint(
        '두 손으로 가슴을 만지는 동안 저 눈에 맺힌 빛은 누가 붙들어 주지?',
        '짝이 얼굴이나 가슴에 손전등을 비추고 있으면 내 두 손으로 심장의 핀을 맞출 수 있겠다.');
      return hint('빛이 고정됐다. 심장 뒷면에서 끊긴 파란 선의 나머지는 어디에 있을까?',
        '모형의 가슴에 걸친 금속판과 핀 머리에 같은 물감이 남았다. 한 번에 그은 선이라면 두 끝이 맞닿았을 텐데.');
    }
    if(lastRollPending(s))return hint('현관은 열렸다. 그런데 세 글자를 다 찾고도 왜 한 명이 대답하지 않았지?',
      p.lamp?'13번은 음악실 앞 거울에 있다. 내 불빛이 저 아이의 얼굴을 가리고 있을까?':
        '13번 명찰의 화살표. 음악실 앞 거울 건너편에서도 글자가 같은 쪽부터 보일까?');
    if(m.sealed)return hint('아래층에서 무거운 빗장이 풀렸다. 처음엔 꿈쩍 않던 문 쪽이다.',
      s.mode==='solo'?'처음 들어온 1층 현관이다. 이제는 바깥 공기가 들어올지도 모른다.':'처음 들어온 1층 현관이다. 둘이 함께 서면 문이 열릴까?');
    const right=()=>hint('숙직실에서 마지막 방송을 맡았다면 원고에도 이 도장이 남아 있을까?',
      dark('broadcast')?'마이크 곁이 어둡다. 손전등이 비치면 종이에 번진 붉은색부터 눈에 띌 텐데.':
        '마이크 곁에 놓인 종이들 중 날짜 위에 붉은 도장이 반만 찍힌 게 있을지도 모른다.');
    const left=()=>hint(c.sealRight?'판자로 창을 막은 2-B. 나뭇가루가 묻은 종이를 어느 책상에서 접었을까?':
      '판자로 창을 막은 교실에 책상이 남았다. 마지막까지 여기 앉아 있던 애는 누구였을까?',
      dark('empty2')?'책상이 어둠에 묻혀 있다. 손전등이 닿으면 먼지 사이로 종이 모서리가 보일 텐데.':
        '칠판 가까운 책상 위, 먼지 사이로 접힌 종이의 붉은색이 보일까?');
    const board=()=>hint('악보 앞 두 칸에 묻은 분필 가루. 음악실 창가 쪽 칠판에 지우다 만 마디가 있을까?',
      dark('music')?'칠판이 너무 어둡다. 손전등 불빛에 분필 가루가 하얗게 뜨지 않을까?':
        '피아노 뒤 칠판에 빛이 비치면 지웠던 획이 떠오른다. 앞 두 칸에 들어갈 음일까?');
    if(here==='broadcast'&&!c.sealRight)return right();
    if(here==='empty2'&&!c.sealLeft)return left();
    if(c.sealFit)return hint('찢긴 부적 두 조각이 다 모였다. 수첩에 끼워 둔 종이의 먹선을 이어 볼까?',
      c.sealFit.turned?'한쪽 글씨가 거꾸로다. 종이를 반 바퀴 돌리면 붉은 테두리도 맞출 수 있겠다.':
        '글씨는 바로 섰다. 높낮이만 맞으면 끊긴 붉은 테두리가 한 줄이 될 텐데.');
    if(!c.chalkNotes.length && (p.floor===2 || c.mirrorNote))return board();
    if(!c.mirrorNote)return mirrorQuestion();
    if(!c.sealRight)return right();
    if(!c.sealLeft)return left();
    if(m.progress===3)return hint('소리는 멎었는데 시계는 왜 계속 갈까? 맞댄 두 조각의 뒷면이 마음에 걸린다.',
      '피아노 그림 밑에 나란히 그린 무늬. 뚜껑에 번진 인장 자국과 어디가 닮았지?');
    if(!m.startedAt)return hint(c.pullRead?'연습 쪽지에는 같은 곡이 네 번이라 했다. 첫 소리가 난 순간엔 뭘 쥐고 있었지?':
      '이미 열린 문인데도 악보에는 문고리를 따로 그려 놨다. 건반보다 먼저 소리를 내는 게 있을까?',
      '음악실 문에 달린 황동 고리가 박자에 맞춰 떤다. 그 고리에 손을 대면 첫 곡이 시작될까?');
    if(m.steadyBy===id)return hint('내가 추를 붙잡으니 건반이 잠잠해졌다. 연주는 다른 손에 맡겨야겠다.',
      '짝이 세 음을 다 짚을 때까지는 추에서 손을 떼지 않는 게 좋겠다.');
    if(s.mode==='coop' && m.guardBy===id)return hint('불빛을 거두면 그림자가 다시 다가올 것 같다. 건반은 짝에게 맡겨 볼까?',
      hauntedDoor(m)+' 틈의 얼굴에 손전등이 닿아 있는 동안만 짝이 건반을 누를 수 있다.');
    if(!supportsPianist(m,id))return s.mode==='solo'?hint('창가의 작은 추가 흔들릴 때마다 건반도 손끝에서 떨린다.',
      '피아노 곁 메트로놈의 추를 붙들어 두면 건반도 가라앉을 것 같다.'):
      hint(hauntedDoor(m)+' 너머의 그림자와 창가의 추가 같은 박자로 흔들린다.',
        '한 사람이 추를 잡거나 '+hauntedDoor(m)+' 틈의 얼굴에 빛을 붙들어 두면, 다른 한 사람의 건반은 잠잠해지겠지.');
    return hint('칠판에 남은 두 음, 그리고 거울 김 너머의 마지막 음. 이제 한 곡으로 이어진다.',
      '수첩의 찢긴 악보에 세 음이 모였다. '+(m.progress===2?'이제 거울에 남은 한 음뿐이다.':m.progress?'칠판의 두 번째 음을 짚을 차례다.':'분필 가루가 묻은 칸부터 차례로 짚어 볼까?'));
  }
  function sealOrder(s){
    const orders=world().lid.orders;
    return orders[s.music.sealCode]||orders[0];
  }
  function alignSeal(s,p,action){
    const c=s.mystery,fit=c.sealFit;
    if(!fit || s.day!==2 || s.practice || p.away || !c.sealLeft || !c.sealRight || s.music.sealed)return '';
    // Absolute positions and a shared revision keep simultaneous hands and retries in sync.
    const match=/^align:(0|[1-9]\d*):(0|-?[1-3]):([01])$/.exec(action);
    if(!match || +match[1]!==fit.revision || !Number.isSafeInteger(fit.revision+1))return '';
    const dy=+match[2],turned=match[3]==='1';
    if(dy===fit.dy && turned===fit.turned)return '';
    if(dy || turned){
      c.sealFit={dy,turned,revision:fit.revision+1};
      return '';
    }
    c.sealFit=null;
    addLog(s,'찢긴 부적의 붉은 테두리가 이어졌다. 가운데에 封 한 글자가 떠올랐다.');
    return '두 조각의 도장이 맞물렸다. 종이 뒷면에서 검은 피아노가 비친다.';
  }
  function pressStamp(s,key,action,now){
    const m=s.music;
    const hit=/^seal:([012]):([012])$/.exec(action);
    if(!hit || key!=='piano' || s.day!==2 || !m.startedAt || m.sealed || m.progress!==3 || mystery().missingSeal(s))return '';
    const step=m.imprints||0,index=+hit[2];
    // A partner or a retried packet may already have pressed this stamp.
    if(+hit[1]!==step)return '';
    const ok=sealOrder(s)[step]===index;
    m.lastStamp={at:now,index,ok};
    m.imprints=ok?step+1:0;
    if(!ok)return '부적이 들뜨며 먹물이 번졌다. 뒷면의 첫 그림부터 다시 보자.';
    if(m.imprints<3)return world().lid.names[index]+' 무늬가 종이에 찍혔다.';
    m.sealed=true;m.due=0;m.steadyBy=null;m.guardBy=null;m.guardSince=0;m.shadow=null;
    if(s.practice)s.phase='won';
    addLog(s,'세 인장이 찍히고 피아노 뚜껑에 부적이 붙었다.');
    if(lastRollPending(s))return '음악실 봉인 완료. 문밖 거울에서 “13번”을 부르는 소리가 난다.';
    return s.practice?'음악실 봉인 연습 완료.':'음악실 봉인 완료. 1층 현관으로 돌아가세요.';
  }
  // A disconnected player cannot block a door. If its moving leaf crosses
  // the saved pose, leave a clear standing spot on the same side for rejoin.
  function clearDoorSweep(s,now,stall){
    const p=actors(s).find(q=>q.away && !q.trapped && q.floor===1);
    const w=world(),clear=(x,z)=>w.canStand(1,x,z,.23,s.washroom,now);
    if(!p || clear(p.x,p.z))return;
    const {frontZ,centres,doorW}=w.washroom;
    let {x,z}=p;
    if(stall==null)z+=room(p)==='restroom'?-.55:.55;
    else if(z>=frontZ)z=frontZ+.36;
    else {
      x=centres[stall]+.40;
      z=frontZ-doorW;
    }
    if(clear(x,z))Object.assign(p,{x,z,warp:p.warp+1});
  }
  function interact(s,id,key,action,now) {
    const p=s.players[id], m=s.music, g=s.science;
    const other=actors(s).find(q=>q.id!==id);
    if(p.trapped) {
      if(action!=='use' && action!=='knock') return '2-B 폐교실에 갇혔다.';
      const door=s.lockup??={id:p.id,caughtAt:null,freedAt:null};
      if(s.mode==='coop' && door.knockAt!=null && now-door.knockAt<460)return '';
      // Old saves with earlier knocks have already spent the encounter.
      if(p.knocks===0 && door.firstKnockAt==null)door.firstKnockAt=now;
      // The captive missed the entire reading window. One fresh knock
      // dislodges only the paper, never the visitor or the rescue latch.
      if(loosePaper(s))door.noteAt=now;
      door.knockAt=now;
      p.knocks++;
      if(s.mode==='solo' && p.knocks>=3) {release(s,p,now); return '잠금쇠가 열렸다.';}
      if(s.mode==='solo')return p.knocks===1?'철문이 흔들렸다.':'잠금쇠가 들렸다. 한 번만 더.';
      addLog(s,'2-B 폐교실 창가, 분실물 사물함에서 노크가 들린다.'); return '철문을 두드렸다.';
    }
    if(action.startsWith('cue:'))return cueAction(s,id,action);
    if(action.startsWith('slip:'))return mystery().takeSlip(s,id,action);
    if(action==='read') return s.book===id?'수첩을 펼쳤다.':'수첩이 필요하다.';
    if(action==='give' || (action==='use' && key==='give')) {
      if(s.book!==id || !isFree(other) || !Number.isFinite(targetScore(s,p,'give',other))) return '가까이에서 동료를 바라보고 수첩을 건네세요.';
      s.book=other.id;m.cue=null; addLog(s,'수첩을 건넸다.'); return '동료에게 수첩을 건넸다.';
    }
    if(action.startsWith('align:'))return alignSeal(s,p,action);
    if(action.startsWith('seal:'))return pressStamp(s,key,action,now);
    if(action.startsWith('pa:')){
      if(key!=='paMixer')return '';
      const notice=mystery().switchCircuit(s,p,action,now);
      if(notice && !s.mystery.pa.mask)addLog(s,'방송실의 네 회선이 모두 끊겼다.');
      return notice;
    }
    if(action.startsWith('note:')) {
      if(s.day!==2)return '';
      if(key!=='piano' || m.sealed || !m.startedAt) return '건반에 손이 닿지 않는다.';
      const blank=missingPitch(s.mystery);
      if(blank)return blank;
      if(now<m.hushUntil) return '주변이 고요하다. 첫 연주를 기다리세요.';
      if(m.progress>=3) return mystery().missingSeal(s) || '뚜껑의 붉은 자국이 종이 두 장과 꼭 맞는다.';
      if(!supportsPianist(m,id)) return s.practice?'메트로놈의 추를 멈춰 두면 건반의 떨림이 가라앉습니다.':s.mode==='solo'?'추가 한 번 흔들릴 때마다 건반이 손끝을 밀어낸다.':'문틈의 형체와 메트로놈이 같은 박자로 흔들린다. 혼자서는 건반을 누를 수 없다.';
      const note=action.slice(5),index=pitches.indexOf(note);
      if(index<0) return '';
      if(note!==m.pattern[m.progress]) {
        const pa=s.mystery.pa;
        if(!s.practice && pa?.mask===0 && pa.usedAt==null){
          pa.usedAt=now;
          addLog(s,'방송실 퓨즈가 끊어지며 틀린 음을 삼켰다.');
          return '딱. 방송실 스피커가 틀린 음을 삼켰다. 퓨즈가 끊겼지만 연주는 이어진다.';
        }
        capture(s,p,now); resetMusic(s); return '틀린 음. 뒤에서 누군가 손목을 잡았다.';
      }
      m.lastKey={index,at:now};
      m.cue=null;
      m.progress++;
      if(m.progress===3) {
        m.shadow=null;m.guardBy=null;m.guardSince=0;
        return '시계는 아직 간다. '+(mystery().missingSeal(s) || '뚜껑에 붉은 자국이 떠올랐다.');
      }
      return note+' … ('+m.progress+'/3)';
    }
    if(action.startsWith('call:') && key==='rollMirror'){
      const wasReleased=s.mystery.roll.released;
      const notice=mystery().callName(s,p,action.slice(5),now);
      if(!wasReleased && s.mystery.roll.released)addLog(s,'2층 서쪽 끝에서 마지막 출석을 부르는 소리가 들렸다.');
      return notice;
    }
    if(/^wipe:[0-4]$/.test(action) && key==='mirrorCode'){
      const notice=mystery().wipe(s,p,+action[5],now);
      if(notice && s.mode==='coop')addLog(s,'물에 번졌던 마지막 칸이 수첩에 나타났다.');
      return notice;
    }
    if(action.startsWith('fit:')){
      if(key!=='mannequin' || !canFit(s) || !/^fit:[0-7]$/.test(action))return '지금은 핀을 끼울 수 없다.';
      if(!pinSupported(s,id))return '모형이 눈을 깜박였다. 동료가 얼굴을 비춰야 한다.';
      if(+action.slice(4)!==pinMark(s))return '핀이 헛돈다. 바깥 테와 핀 머리의 파란 선이 끊겨 있다.';
      g.installed=true;
      for(const a of actors(s))a.fitting=false;
      addLog(s,'딸깍. 모형의 가슴 안에서 뛰던 소리가 멎었다.');
      return '황동 핀이 맞물렸다. 어깨에 걸린 흰 실밥이 떨린다.';
    }
    const tapeAction=key==='rollTape' && action.startsWith('tape:');
    const tagAction=key==='rollTag' && action.startsWith('tag:');
    if(action!=='use' && !tapeAction && !tagAction) return '';
    const clue=mystery(),wasKnown=clue.recorded(s,key);
    const discovery=tapeAction?clue.operateTape(s,p,action.slice(5),now):
      tagAction?clue.turnTag(s,p,action,now):clue.use(s,p,key,now);
    if(discovery!==undefined){
      if(s.mode==='coop' && !wasKnown && clue.recorded(s,key))addLog(s,'수첩에 새 글씨가 번졌다.');
      return discovery;
    }
    if(key && /^(tap|plug|stall):[12]$/.test(key)){
      const [type,n]=key.split(':'),i=Number(n)-1,state=s.washroom;
      if(type==='stall'){
        if(now<state.stallUntil[i])return '';
        if(actors(s).some(q=>isFree(q) && q.floor===1 && world().stallSweep(i,q.x,q.z)))
          return '문이 움직일 공간이 필요하다. 문에서 한 걸음 비켜서세요.';
        state.stalls[i]=!state.stalls[i];state.stallUntil[i]=now+360;
        clearDoorSweep(s,now,i);
        return n+'번 칸 문을 '+(state.stalls[i]?'열었다.':'닫았다.');
      }
      state.volumes[i]=world().basinVolume(state,i,now);state.waterAt[i]=now;
      if(type==='plug'){
        state.plugs[i]=!state.plugs[i];return '물마개를 '+(state.plugs[i]?'끼웠다.':'뺐다.');
      }
      state.taps[i]=!state.taps[i];
      if(!state.taps.some(Boolean)){
        state.cleared=0;state.printAt=null;
      }
      if(state.taps[i] && s.day===2 && !s.mystery.mirrorNote)return '거울에 김이 서린다. 지워진 자국을 소매로 닦아 보자.';
      if(state.taps[i])return '물이 흐르자 거울에 김이 서렸다. 누가 손가락으로 글씨를 썼다.';
      return state.taps.some(Boolean)?'수도꼭지를 잠갔다. 옆에서 물소리가 들린다.':'수도꼭지를 잠갔다. 거울의 김이 걷힌다.';
    }
    const light=world().lightSwitches[room(p)];
    if(light && key===light.id){
      s.lights??=darkRooms();
      s.lights[light.room]=!s.lights[light.room];
      return light.name+' 조명을 '+(s.lights[light.room]?'켰다.':'껐다.');
    }
    switch(key) {
      case 'washEntry':{
        const notice=world().washEntry.toggle(s.washroom,actors(s).filter(isFree),now);
        if(s.washroom.entryChangedAt===now)clearDoorSweep(s,now);
        return notice;
      }
      case 'book':{
        const found=s.mystery.bookFound;
        s.book=id;s.bookDrop=null;s.mystery.bookFound=true;addLog(s,'괴담 수첩을 주웠다.');
        return found?'수첩을 되찾았다. 적어 둔 기록이 그대로 남아 있다.':'수첩을 주웠다. 첫 장에 당번 이름이 적혀 있다.';
      }
      case 'east1': case 'east2': {
        if(s.eastOpen || p.away)return '';
        if(key==='east1' && !world().eastLatch.ready(s)){
          if(s.eastLatch && now-s.eastLatch.at<420)return '';
          s.eastLatch={floor:1,at:now};
          return '위층에서 걸어 둔 사슬이 팽팽하다. 자물쇠 오른쪽에 긁힌 자국이 두 줄 있다.';
        }
        if(s.eastLatch?.floor===1)s.mystery.roll.latchSeen=true;
        s.eastLatch={floor:p.floor,at:now};
        s.eastOpen=true;
        if(s.mode==='coop')addLog(s,'동쪽 비상계단의 사슬이 풀렸다.');
        return key==='east1'?'살짝 당기자 사슬이 발밑으로 떨어졌다. 위층으로 길이 뚫렸다.':
          '녹슨 빗장이 풀렸다. 비상계단을 걸어서 내려갈 수 있다.';
      }
      case 'musicDoor': case 'musicRearDoor':return openMusic(s,id,key,now);
      case 'rescue': if(other?.trapped) {release(s,other,now); return '동료를 구출했다.';} return '';
      case 'mannequin':
        if(g.sealed) return s.practice || m.sealed?'천 아래가 고요하다.':'천 아래가 고요하다. 수놓은 피아노 옆에 붉은 부적이 두 조각으로 갈라져 있다.';
        if(s.mode==='solo' && !g.stand) {g.stand=true;g.watched=true;g.due=0;return '예비 손전등을 받침대에 고정했다.';}
        if(s.mode==='coop' && (!other || !looking(s,other))) return '손을 뻗자 모형의 눈이 움직인다. 동료의 불빛이 닿지 않는다.';
        if(!g.installed) {
          if(!s.items.heart) return '가슴의 빈 홈에 뭔가 끼웠던 자국이 있다.';
          if(!s.mystery.chestPin)return '심장이 홈에서 미끄러진다. 파란 물감 자국이 끊긴 자리에 황동 고정핀이 빠져 있다.';
          if(!s.mystery.stubDriver)return '핀 머리에 일자 홈이 있다. 짧은 드라이버가 있어야 가슴 안에서 돌릴 수 있다.';
          return '일자드라이버로 핀을 돌려 끊긴 물감 자국을 이어 보자.';
        }
        if(!s.items.cloth) return '모형의 어깨에 흰 실밥이 걸려 있다.';
        return returnForSecondDay(s,now);
      case 'metronome':
        if(m.sealed)return '추도 피아노도 잠잠하다. 아래층에서 빗장이 풀렸다.';
        if(!m.startedAt)return '메트로놈이 고요하다. 문고리 쪽에서만 작은 진동이 느껴진다.';
        if(m.progress===3)return '추는 멎었다. 피아노 뚜껑에 붉은 자국이 번진다.';
        if(m.steadyBy==='stand')return '추는 가운데에 단단히 고정돼 있다. 손을 떼도 건반이 떨리지 않는다.';
        if(m.steadyBy===id) {m.steadyBy=null;m.cue=null;return '메트로놈을 놓았다.';}
        if(m.steadyBy)return '동료가 추를 잡고 있다. 건반 쪽에서 떨림이 가셨다.';
        if(s.mode==='solo'){
          m.steadyBy='stand';
          return '딸깍. 추를 가운데에 고정했다. 이제 두 손이 자유롭다.';
        }
        m.steadyBy=id; return '추를 붙잡았다. 내가 이 자리에 있는 동안 짝의 건반이 잠잠해진다.';
      case 'piano':{
        if(m.sealed) return '낡은 피아노가 잠들었다.';
        if(!m.startedAt) return '건반은 움직이지 않는다. 문고리만 박자에 맞춰 떨린다.';
        if(m.progress!==3) return '';
        const missing=mystery().missingSeal(s);
        if(missing)return missing;
        return '뚜껑에 찍힌 해와 달, 매화. 부적 뒷면의 순서대로 눌러 보자.';
      }
      case 'exit':
        if(!g.sealed || !m.sealed) return s.day===1?'현관의 빗장이 잠겨 있다. 위층에서 무언가 질질 끌리는 소리가 난다.':'손잡이를 잡자 위층에서 건반 하나가 울렸다.';
        if(s.mode==='coop' && (!isFree(other) || room(other)!==S('exit').room)) return '동료도 현관에 모여야 한다.';
        s.phase='won';addLog(s,'봉인된 구교사에서 탈출했다.');return '탈출 성공.';
      default: return '가까이에 조사할 대상이 없다.';
    }
  }
  function applyPose(s,p,pose,now) {
    if(!pose || s.phase!=='active') return true;
    if((pose.warp ?? 0)!==p.warp) return false;
    if(p.trapped){
      if(typeof pose.lamp==='boolean'){
        p.lamp=pose.lamp;
        if(s.mode==='coop')readLockerPaper(s,p,now);
      }
      return true;
    }
    if(!Number.isFinite(pose.x)||!Number.isFinite(pose.z)) return false;
    const distance=dist(p,pose);
    if(distance===0) {
      if(pose.floor!==p.floor) return false;
    } else {
      const limit=Math.min(3.6,Math.max(.32,(now-p.movedAt)*.009+.22));
      if(distance>limit) return false;
      // Replay the physical path from the last accepted floor, including the handrails and landings.
      const reached=world().move(p.floor,p.x,p.z,pose.x-p.x,pose.z-p.z,s.eastOpen,s.washroom,now,s.science);
      if(reached.floor!==pose.floor || dist(reached,pose)>.045) return false;
      if(bellPhase(s,now)==='ring' && (inHall(p)||inHall(reached))){
        // Measure from the first footprint, never from the last network packet.
        const feet=s.bell.feet[p.id]??={x:p.x,z:p.z};
        if(dist(feet,reached)>.16){
          capture(s,p,now,true);
          return true;
        }
      }
      p.x=reached.x;p.z=reached.z;p.floor=reached.floor;
    }
    if(Number.isFinite(pose.yaw)) p.yaw=pose.yaw%(Math.PI*2);
    if(Number.isFinite(pose.pitch)) p.pitch=Math.max(-1.53,Math.min(1.53,pose.pitch));
    if(typeof pose.lamp==='boolean') p.lamp=pose.lamp;
    p.fitting=Boolean(pose.fitting && canFit(s) && Number.isFinite(targetScore(s,p,'mannequin',S('mannequin'))));
    // Only the number of fingertips reaching for the glass is visible to a
    // partner. The order of the actual name stays local until submission.
    if(s.mode==='coop'){
      if(Number.isInteger(pose.rollMarks) && pose.rollMarks>=0 && pose.rollMarks<=3 &&
         mystery().rollReady(s,p) && canInspect(s,p,'rollMirror'))p.rollMarks=pose.rollMarks;
      else delete p.rollMarks;
    }
    p.movedAt=now;return true;
  }
  function step(s,id,pose=null,action='',now=Date.now(),expectedTarget) {
    const p=s.players[id];
    if(!p) return {notice:'참가자를 찾을 수 없습니다.',teleport:false};
    if(p.away) return {notice:'',teleport:false};
    const warp=p.warp;
    if(action==='restart' && (s.phase==='won' || s.phase==='lost')) {
      const fresh=s.practice?createMusicPractice(now):create(s.mode,now);
      if(s.players.p2) addPlayer(fresh,now);
      for(const [k,q] of Object.entries(fresh.players)) q.warp=s.players[k].warp+1;
      Object.assign(s,fresh);
      return {notice:s.practice?'음악실 앞에서 연습을 다시 시작합니다.':'1일차 현관에서 다시 시작합니다.',teleport:true};
    }
    if(pose && (pose.warp ?? 0)!==p.warp) {
      tick(s,now);return {notice:'',teleport:true};
    }
    const accepted=applyPose(s,p,pose,now);
    tick(s,now);
    if(!accepted || p.warp!==warp) return {notice:'',teleport:true};
    if(s.phase!=='active' || !action || typeof action!=='string') return {notice:'',teleport:false};
    const key=context(s,id).target;
    // A partner may have picked up the object since the last client view.
    // An optional target can only veto an action, never grant extra reach.
    if(action==='use' && expectedTarget!==undefined && (!key || key!==expectedTarget))
      return {notice:'',teleport:false};
    const readingCard=key==='heartCabinet' && s.day===1 && s.mystery.cabinetOpen;
    const firstGlass=action==='use' && key==='mirrorCode' && s.day===1 && !s.mystery.mirrorRead;
    const scrap=key==='sealLeft'||key==='sealRight';
    const firstPickup=(key==='stallKey'||key==='wetTrace'||scrap) && !mystery().recorded(s,key);
    const notice=interact(s,id,key,action,now);
    // Watching the shadow is a private inspection. It must never arm the bell
    // or grant a footprint. The actual warning can be read before the book.
    if(action==='use' && key==='hallClock' && notice && (p.lamp || s.lights.entrance))
      return {notice,examined:key,teleport:false};
    if(action==='use' && key==='paMixer' && mystery().canMix(s,p))
      return {notice,examined:key,teleport:false};
    if(action==='use' && key==='pullNote' && mystery().pullLit(s,p))
      return {notice,examined:key,mount:world().musicPulls.indexOf(aimedSlip(p)),teleport:false};
    if(firstGlass && s.mystery.mirrorRead && s.mystery.mirrorKnockAt===now)
      return {notice,examined:'mirrorKnock',teleport:false};
    if(action==='use' && firstPickup && mystery().recorded(s,key))
      return {notice,examined:scrap && s.mystery.sealFit?'sealPair':key,teleport:false};
    if(action==='use' && readingCard && s.items.heart)return {notice,examined:'loanCard',teleport:false};
    if(action==='use' && ['deskMemo','broadcastLog','rollBook','rollTag','rollTape','rollShoes','looseThread'].includes(key)
      && (p.lamp||s.lights[room(p)]) && (key==='rollTape' || key==='rollTag' ?
        s.mystery.bookFound && s.mystery.roll[key==='rollTape'?'tape':'tag']?.at!=null : mystery().recorded(s,key))){
      return {notice,examined:key,teleport:false};
    }
    return {notice,teleport:p.warp!==warp};
  }
  function canInspect(s,p,key){
    const spot=S(key);
    return spot && room(p)===spot.room && Number.isFinite(targetScore(s,p,key,spot));
  }
  const rules={create,createMusicPractice,addPlayer,context,objective,lockerThought,notes,journalPages,scoreLine,reflection,supportsPianist,duet,finalDeadline,shadowInside,bellPhase,dismissalTrail,followingSteps,followingPace,step,tick,pitches,canInspect,pinMark,pinSupported,sealOrder};
  root.RULES=rules;
  if(typeof module!=='undefined' && module.exports) module.exports=rules;
})(globalThis);
