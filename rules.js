/* Shared by the stand-alone browser game and the room server. */
(function (root) {
  'use strict';
  const world = () => root.WORLD || (typeof require === 'function' && require('./world.js'));
  const mystery = () => root.MYSTERY || require('./mystery.js');
  const pitches = ['도', '레', '미', '파', '솔', '라', '시'];
  const phrases = [['라', '파', '시'], ['미', '도', '라'], ['시', '레', '파'], ['솔', '미', '도']];
  const rounds = (root.ELISE_SCORE || require('./score-timing.js')).roundDurationsMs;
  const shadowAdvancePerRound = [.73,.79,.86,.90];
  const reach = 1.48;
  const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  const actors = s => Object.values(s.players);
  const S = k => world().spots[k];
  const darkRooms = () => Object.fromEntries(Object.keys(world().lightSwitches).map(id=>[id,false]));
  const freshWashroom = now => ({taps:[false,false],plugs:[false,false],volumes:[0,0],waterAt:[now,now],
    stalls:[true,true],stallUntil:[0,0],entryOpen:true});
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
      day:1,practice:false,lights:darkRooms(),washroom:freshWashroom(now),mystery:mystery().create(),
      players:{p1:actor('p1', now)}, items:{heart:false, cloth:false},
      book:null, bookDrop:{...S('book')}, eastOpen:false, washKnockAt:null, log:[], lastEvent:0, tickAt:now,
      science:{sealed:false, installed:false, stand:false, watched:false, due:0, x:model.targetX,z:model.targetZ},
      music:{sealed:false, ...quietMusic(), pattern:[]}};
  }
  function quietMusic() {
    return {startedAt:0,round:0,due:0,progress:0,steadyBy:null,door:null,
      hushUntil:0,playerStarted:null,guardBy:null,guardSince:0,shadow:null};
  }
  function startMusicDay(s,now) {
    s.day=2;
    s.lights=darkRooms();
    s.washroom=freshWashroom(now);
    s.washKnockAt=null;
    Object.assign(s.science,{sealed:true,due:0,watched:false,stand:false});
    Object.assign(s.music,quietMusic(),{sealed:false,pattern:phrases[Math.floor(Math.random()*phrases.length)].slice()});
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
    if(!spot || spot.floor!==p.floor)return -Infinity;
    const lightSwitch=key.startsWith('lightSwitch:');
    const fixture=/^(tap|plug|stall):/.test(key);
    if((lightSwitch || fixture) && room(p)!==spot.room)return -Infinity;
    let x=spot.targetX ?? spot.x,z=spot.targetZ ?? spot.z;
    if(key==='mannequin'){x=s.science.x;z=s.science.z;}
    if(spot.insideX!==undefined && room(p)!==spot.room){
      x=spot.insideX;z=spot.insideZ;
    }
    const dx=x-p.x,dz=z-p.z,range=lightSwitch?1.42:fixture?1.66:key==='give'?1.65:2.12;
    const horizontal=Math.hypot(dx,dz);
    if(horizontal>range)return -Infinity;
    const w=world(),eyeY=1.59+w.relativeHeight(p.floor,p.x,p.z);
    const dropped=key==='book' && !spot.id;
    const y=(spot.targetY ?? (dropped ? .10 : targetHeights[key]))+w.relativeHeight(p.floor,x,z);
    const dy=y-eyeY,distance=Math.hypot(horizontal,dy);
    const forward=Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz;
    if(horizontal>.22 && forward<0)return -Infinity;
    const alignment=(forward*Math.cos(p.pitch)+dy*Math.sin(p.pitch))/Math.max(.001,distance);
    const isClue=['deskMemo','broadcastLog','chalkCode','mirrorCode','stallKey','heartCabinet'].includes(key)
      || key.startsWith('rag') || Boolean(mystery().finds[key]);
    const angle=key.startsWith('plug:') ? .977 : (fixture || lightSwitch || isClue) ? .93 : .77;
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
  const eyeHeightProps=new Set(['cabinet','locker','hallCabinet','specimenCase','medical','janitor','rescue','stallSide','stallJamb','stallDoor','gate']);
  function shinesOn(p,target,floor,range,cosine) {
    if(p.trapped || !p.lamp || p.floor!==floor) return false;
    const dx=target.x-p.x, dz=target.z-p.z;
    const distance=Math.max(.01,Math.hypot(dx,dz));
    const forward=(Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz)/distance;
    if(distance>range || forward<=cosine || Math.abs(p.pitch)>=.83) return false;
    const plan=world().floors[p.floor];
    for(const w of plan.walls) {
      if(cutsSight(p,target,w.x1-.075,w.z1-.075,w.x2+.075,w.z2+.075)) return false;
    }
    return !plan.props.some(q=>q.solid && eyeHeightProps.has(q.type)
      && cutsSight(p,target,q.x-q.hw,q.z-q.hd,q.x+q.hw,q.z+q.hd));
  }
  const looking=(s,p)=>shinesOn(p,s.science,S('mannequin').floor,14,.63);
  function warpTo(p,spot,now) {
    Object.assign(p,{x:spot.x,z:spot.z,floor:spot.floor,yaw:spot.yaw || 0,pitch:0,warp:p.warp+1,movedAt:now});
  }
  function resetMusic(s) {
    Object.assign(s.music,quietMusic());
  }
  function shadowPosition(door,progress) {
    const distance=2.35-progress*3.25;
    const role=door.id==='musicRearDoor'?'back':'front';
    const opening=world().floors[door.floor].doors.find(d=>d.room==='music' && d.role===role);
    return {x:opening.x+door.normalX*distance,z:opening.z+door.normalZ*distance,progress,held:false};
  }
  function openMusic(s,id,key,now) {
    const m=s.music;
    if(m.sealed) return '열린 문 너머로 고요한 음악실이 보인다.';
    if(m.startedAt) return '손잡이가 차갑다. 네 번째 연주가 끝나기 전에 봉인해야 한다.';
    if(!s.book) return '현관의 괴담 수첩이 필요하다.';
    Object.assign(m,{startedAt:now,hushUntil:now+900,round:1,due:now+900+rounds[0],
      door:key,playerStarted:id,shadow:shadowPosition(S(key),0)});
    addLog(s,'문고리를 잡는 순간 피아노 소리가 뚝 끊겼다.');
    return '손잡이가 돌아갔다. 잠깐의 정적 뒤에 첫 연주가 시작된다.';
  }
  function supportsPianist(m,id) {
    return (m.steadyBy && m.steadyBy!==id) || (m.guardBy && m.guardBy!==id);
  }
  function capture(s,p,now) {
    if(!p || p.trapped) return;
    if(s.book===p.id) {
      s.book=null;
      s.bookDrop={floor:p.floor,x:p.x,z:p.z,room:room(p)};
    }
    p.trapped=true; p.knocks=0;
    if(s.music.steadyBy===p.id) s.music.steadyBy=null;
    warpTo(p,S('rescue'),now);
    addLog(s,'2-B 폐교실 안에서 잠금쇠 소리가 났다.');
    if(s.mode==='coop' && actors(s).every(a=>a.trapped)) {
      s.phase='lost';
      addLog(s,'모두 2-B 폐교실에 갇혔다.');
    }
  }
  function release(s,p,now) {
    p.trapped=false; p.knocks=0;
    warpTo(p,S('rescue'),now);
    addLog(s,'2-B 폐교실의 잠금쇠가 풀렸다.');
  }
  function tick(s,now) {
    const dt=Math.max(0,Math.min((now-s.tickAt)/1000,.5));
    s.tickAt=now;
    if(s.phase!=='active') return;
    mystery().tick(s,now);
    const free=actors(s).filter(p=>!p.trapped);
    const inScience=free.filter(p=>room(p)===S('mannequin').room);
    const model=s.science;
    const anchor=S('mannequin');
    model.watched=s.day===1 && (model.stand || free.some(p=>looking(s,p)));
    if (s.day===1 && !model.sealed && inScience.length && !model.watched) {
      if (!model.due) model.due=now+22000;
      const nearest=inScience.reduce((a,b)=>dist(a,model)<dist(b,model)?a:b);
      const dx=nearest.x-anchor.targetX, dz=nearest.z-anchor.targetZ;
      const len=Math.max(.01,Math.hypot(dx,dz));
      const travel=Math.min(1.15,len);
      const goal={x:anchor.targetX+dx/len*travel,z:anchor.targetZ+dz/len*travel};
      const d=dist(goal,model);
      const rate=Math.min(1,dt*.6/Math.max(.01,d));
      model.x+=(goal.x-model.x)*rate; model.z+=(goal.z-model.z)*rate;
      if(now>=model.due) {
        capture(s,nearest,now); model.due=0; model.x=anchor.targetX; model.z=anchor.targetZ;
      }
    } else {
      model.due=0;
    }
    if(s.day!==2 || s.phase!=='active' || !s.music.startedAt || s.music.sealed) return;
    const inMusic=free.filter(p=>!p.trapped && room(p)===S('piano').room);
    const music=s.music;
    if(music.steadyBy && music.steadyBy!=='stand') {
      const holder=s.players[music.steadyBy];
      if(!holder || holder.trapped || !nearby(holder,S('metronome'),1.9)) music.steadyBy=null;
    }
    while(music.due && now>=music.due) {
      if(music.round===4) {
        const first=s.players[music.playerStarted];
        capture(s,inMusic.find(p=>p.id!==music.steadyBy) || inMusic[0] || (!first?.trapped && first) || free.find(p=>!p.trapped),now);
        resetMusic(s); return;
      }
      music.round++;
      music.due+=rounds[music.round-1];
      addLog(s,'피아노가 더 빠르게 '+music.round+'회차 연주를 시작했다.');
    }
    if(now<music.hushUntil || music.progress===3)return;
    const guard=free.find(p=>!nearby(p,S('piano')) && shinesOn(p,music.shadow,2,8,.94));
    if(!guard)music.guardSince=0;
    else if(guard.id!==music.guardBy || !music.guardSince)music.guardSince=now;
    music.guardBy=guard?.id ?? null;
    const held=Boolean(guard || music.steadyBy);
    const roundIndex=music.round-1;
    const advance=held ? -.15 : shadowAdvancePerRound[roundIndex]*1000/rounds[roundIndex];
    const progress=Math.max(0,Math.min(1,music.shadow.progress+dt*advance));
    music.shadow=shadowPosition(S(music.door),progress);music.shadow.held=held;
    if(progress>=1 && inMusic.length) {
      capture(s,inMusic[0],now);resetMusic(s);
    }
  }
  const sharedTargets=['book','rescue','exit','east2','give','washKnock','washEntry'];
  const dayTargets={
    1:[...sharedTargets,'mannequin'],
    2:[...sharedTargets,'musicDoor','musicRearDoor','piano','metronome']
  };
  function context(s,id,pose) {
    const original=s.players[id];
    if(!original || s.phase!=='active') return {target:null,kind:'',label:''};
    const p=pose ? {...original,...pose} : original;
    const result=(target,label,kind='use')=>({target,label,kind});
    if(original.trapped) return result('knock',s.mode==='solo' ? '문 두드리기 ('+original.knocks+'/3)' : '동료에게 노크 신호 보내기');
    const other=actors(s).find(q=>q.id!==id);
    let key=null,best=-Infinity;
    for(const candidate of dayTargets[s.day]){
      if((candidate==='east2' && s.eastOpen) || (candidate==='rescue' && !other?.trapped)
        || (candidate==='give' && (!other || other.trapped || s.book!==id)))continue;
      const spot=candidate==='book'?s.bookDrop:candidate==='give'?other:candidate==='washEntry'?world().washEntry.target(p,s.washroom):S(candidate);
      const score=targetScore(s,p,candidate,spot);
      if(score>best){key=candidate;best=score;}
    }
    for(const clue of mystery().targets(s,p)){
      const score=targetScore(s,p,clue,S(clue));
      if(score>best){key=clue;best=score;}
    }
    const light=world().lightSwitches[room(p)];
    if(light && targetScore(s,p,light.id,light)>best) {
      return result(light.id,light.name+' 조명 '+(s.lights?.[light.room]?'끄기':'켜기'));
    }
    const wash=washTarget(s,p);
    if(wash && wash.score>best)return result(wash.target,wash.label);
    const clueLabel=mystery().label(s,key);
    if(clueLabel)return result(key,clueLabel);
    if(key==='washEntry')return result(key,s.washroom?.entryOpen===false?'미닫이문 열기':'미닫이문 닫기');
    if(key==='book')return result(key,'괴담 수첩 줍기');
    if(key==='give')return result(key,'동료에게 수첩 건네기');
    if(!key)return result(null,'','');
    const handleLabel=s.music.sealed?'음악실 문 살피기':s.music.startedAt?'음악실 문틈 살피기':'음악실 문고리 잡기';
    const labels={musicDoor:handleLabel,musicRearDoor:handleLabel,east2:'비상계단 빗장 풀기',washKnock:'마지막 칸에 노크하기',
      rescue:'동료 구출하기',
      exit:(s.science.sealed && s.music.sealed)?'현관문 열고 탈출하기':'현관 봉인 확인',
      mannequin:s.science.sealed?'봉인된 모형 살펴보기':s.mode==='solo' && !s.science.stand?'손전등 받침대 설치':!s.science.installed?(s.items.heart && s.mystery.chestPin && s.mystery.stubDriver?'심장 모형 끼워 고정하기':'빈 가슴 살피기'):(s.items.cloth?'하얀 천 덮어 봉인하기':'인체모형 살피기'),
      metronome:s.music.sealed?'멈춘 메트로놈 살펴보기':s.music.steadyBy===id?'메트로놈 놓기':s.mode==='solo'?'메트로놈 추 고정하기':'메트로놈 박자 붙잡기',
      piano:s.music.sealed?'봉인된 피아노 살펴보기':s.music.progress===3?(mystery().missingSeal(s)?'뚜껑의 도장 자국 살피기':'피아노 뚜껑에 부적 붙이기'):'피아노 건반 살펴보기'};
    return result(key,labels[key] || '',key==='piano' && !s.music.sealed && s.music.progress<3 && s.music.startedAt?'piano':'use');
  }
  function objective(s,id) {
    if(s.phase==='waiting')return '동료가 접속하기를 기다리고 있습니다.';
    if(s.phase==='won')return '구교사에서 탈출했습니다.';
    if(s.phase==='lost')return '탐사가 끝났습니다.';
    if(s.players[id]?.trapped)return s.mode==='solo'?'갇혔습니다. 문을 두드려 빗장을 흔드세요.':'갇혔습니다. 문을 두드려 동료에게 신호를 보내세요.';
    if(actors(s).some(p=>p.trapped))return '동료가 갇혔습니다. 노크 소리에 귀 기울이세요.';
    if(s.science.sealed && s.music.sealed)return s.mode==='solo'?'봉인이 끝났습니다. 밖으로 나가세요.':'봉인이 끝났습니다. 동료와 함께 밖으로 나가세요.';
    return '단서를 찾아 괴담의 규칙을 파악하세요.';
  }
  function notes(s,id) {
    if(s.book!==id)return s.book?'수첩은 동료가 들고 있다. 곁에서 건네받을 수 있다.':'손에 든 수첩이 없다.';
    const clues=s.mystery||{};
    if(s.day===1){
      const entries=['첫째 밤','표지 안쪽에 연필로 눌러 쓴 글씨가 있다.',
        '「1-A 청소 당번. 내 자리에 끼워 둠.」','',
        '종이 한가운데가 길게 찢겼다. 남은 말은 ‘시선’과 ‘빈 가슴’뿐이다.'];
      if(clues.deskRead)entries.push('','책상 틈에서 꺼낸 당번 쪽지',
        '「셋째 칸 앞에서는 전등도 손전등도 꺼. 세 번 두드리고 대답이 끝날 때까지 꼼짝 마.」',
        '그 아래, 다른 아이의 글씨가 이어진다. 「흰 천은 화장실에 두고 왔어. 오늘은 내가 청소 당번이니까.」',
        '뒷면엔 청소하다 주운 물건이 적혀 있다. 「가슴에서 빠진 놋쇠 핀은 표본장 앞 실험대에. 짧은 드라이버는 이젤 고치는 애가 빌려 감.」');
      if(clues.broadcastRead)entries.push('','숙직 일지의 먹지 자국',
        '「흰 커튼과 약 냄새. 가슴에서 빠진 모형은 그 방의 철제 장에 넣고 잠갔다. 여분 열쇠는 마지막 칸에서 돌려받을 것.」',
        '여백에 순서가 그려져 있다. 시선을 붙든 모형, 일자 홈의 핀으로 고정한 심장, 그 위를 덮는 천.');
      if(clues.chestPin)entries.push('','황동 고정핀','홈에 눌린 물감이 말라붙어 있다. 짧은 일자드라이버가 맞겠다.');
      if(clues.stubDriver)entries.push('','짧은 일자드라이버','손잡이에 감긴 테이프에 「표본실에서 빌림」이라고 쓰여 있다.');
      if(clues.keyTaken)entries.push('','뒤표지에 03호 열쇠의 녹 자국이 묻었다.');
      return entries.join('\n');
    }
    const chalk=clues.chalkNotes||[],last=clues.mirrorNote||'';
    const entries=['둘째 밤','악보를 떼어 낸 자리에 분필 가루가 묻어 있다. 끝 음이 있던 자리에는 손가락으로 김을 훔친 자국.',
      '「……물이 흐르는 동안만.」 그 아래로는 잉크가 번졌다.','',
      '찢긴 악보　'+[chalk[0]||'□',chalk[1]||'□',last||'□'].join('　·　'),'',
      '악보 뒷장에 붙은 쪽지','「찢어진 도장은 둘이 나눠 가졌다. 한 장은 주인 없는 교실 창가의 맨 끝 책상. 다른 한 장은 당직 선생님이 마지막 방송을 내보낸 자리.」',
      '「음이 끊겨도 네 번째 연주가 끝날 시각은 바뀌지 않아. 그 전에 두 조각을 뚜껑에 붙여.」'];
    if(clues.sealLeft)entries.push('','왼쪽 부적 조각','찢긴 가장자리까지 붉은 도장의 반원이 이어진다.');
    if(clues.sealRight)entries.push('','오른쪽 부적 조각','뒤에 눌린 방송 날짜가 악보에 적힌 날짜와 같다.');
    if(chalk.length)entries.push('','칠판에서 옮긴 두 음　'+chalk.join(' · '),
      '「네 번째 연주가 끝나기 전에. 박자를 붙들면 건반 앞에 설 시간이 생긴다.」',
      '셋째 음 자리에 덧쓴 말이 있다. 「천장 불빛에선 사라지고, 손에 든 빛에선 떠오른다.」');
    if(last)entries.push('','거울에서 받아 적은 끝 음　'+last,'「마지막 울림이 끊기면 뚜껑에 부적을.」');
    if(s.practice)entries.push('','연습용 덧글','추를 고정하고 세 음을 순서대로 누른다. 건반은 숫자 1~7로도 누를 수 있다.');
    if(clues.deskRead || clues.broadcastRead){
      entries.push('','앞장에서 접어 둔 첫째 밤의 기록');
      if(clues.deskRead)entries.push('당번 쪽지. 불을 모두 끄고 셋째 칸을 세 번 두드린 뒤, 답이 끝날 때까지 움직이지 않는다.');
      if(clues.broadcastRead)entries.push('숙직 일지. 흰 커튼과 약 냄새가 나는 방의 잠긴 보관함에 심장을 두었다.');
      if(clues.chestPin && clues.stubDriver)entries.push('모형의 가슴을 닫을 때 쓴 황동 고정핀과 일자드라이버의 자국이 종이에 남았다.');
    }
    return entries.join('\n');
  }
  function interact(s,id,key,action,now) {
    const p=s.players[id], m=s.music, g=s.science;
    const other=actors(s).find(q=>q.id!==id);
    if(p.trapped) {
      if(action!=='use' && action!=='knock') return '2-B 폐교실에 갇혔다.';
      p.knocks++;
      if(s.mode==='solo' && p.knocks>=3) {release(s,p,now); return '잠금쇠가 열렸다.';}
      addLog(s,'2-B 폐교실에서 노크가 들린다.'); return '똑, 똑.';
    }
    if(action==='read') return s.book===id?'수첩을 펼쳤다.':'수첩이 필요하다.';
    if(action==='give' || (action==='use' && key==='give')) {
      if(s.book!==id || !other || other.trapped || !Number.isFinite(targetScore(s,p,'give',other))) return '가까이에서 동료를 바라보고 수첩을 건네세요.';
      s.book=other.id; addLog(s,'수첩을 건넸다.'); return '동료에게 수첩을 건넸다.';
    }
    if(action.startsWith('note:')) {
      if(s.day!==2)return '';
      if(key!=='piano' || m.sealed || !m.startedAt) return '음악실 문고리를 잡고 피아노 앞에 서세요.';
      if(s.mystery.chalkNotes.length!==2 || !s.mystery.mirrorNote)return '찢긴 악보에 아직 빈칸이 남아 있다.';
      if(now<m.hushUntil) return '주변이 고요하다. 첫 연주를 기다리세요.';
      if(m.progress>=3) return mystery().missingSeal(s) || '피아노 뚜껑에 부적을 붙이세요.';
      if(!supportsPianist(m,id)) return s.mode==='solo'?'메트로놈의 추를 먼저 고정하세요.':'동료가 메트로놈을 잡거나 문틈의 검은 형체를 비춰야 한다.';
      const note=action.slice(5);
      if(!pitches.includes(note)) return '';
      if(note!==m.pattern[m.progress]) {
        capture(s,p,now); resetMusic(s); return '틀린 음. 뒤에서 누군가 손목을 잡았다.';
      }
      m.progress++;
      if(m.progress===3) {
        m.shadow=null;m.guardBy=null;m.guardSince=0;
        return '연주가 멎었다. '+(mystery().missingSeal(s) || '부적을 붙이세요.');
      }
      return note+' … ('+m.progress+'/3)';
    }
    if(action!=='use') return '';
    const discovery=mystery().use(s,p,key,now);
    if(discovery!==undefined){
      if(discovery && mystery().finds[key] && s.mystery[key])addLog(s,discovery);
      return discovery;
    }
    if(key && /^(tap|plug|stall):[12]$/.test(key)){
      const [type,n]=key.split(':'),i=Number(n)-1,state=s.washroom;
      if(type==='stall'){
        if(now<state.stallUntil[i])return '';
        if(actors(s).some(q=>q.floor===1 && world().stallSweep(i,q.x,q.z)))
          return '문이 움직일 공간이 필요하다. 문에서 한 걸음 비켜서세요.';
        state.stalls[i]=!state.stalls[i];state.stallUntil[i]=now+360;
        return n+'번 칸 문을 '+(state.stalls[i]?'열었다.':'닫았다.');
      }
      state.volumes[i]=world().basinVolume(state,i,now);state.waterAt[i]=now;
      if(type==='plug'){
        state.plugs[i]=!state.plugs[i];return '물마개를 '+(state.plugs[i]?'끼웠다.':'뺐다.');
      }
      state.taps[i]=!state.taps[i];return '수도꼭지를 '+(state.taps[i]?'틀었다.':'잠갔다.');
    }
    const light=world().lightSwitches[room(p)];
    if(light && key===light.id){
      s.lights??=darkRooms();
      s.lights[light.room]=!s.lights[light.room];
      return light.name+' 조명을 '+(s.lights[light.room]?'켰다.':'껐다.');
    }
    switch(key) {
      case 'washEntry':return world().washEntry.toggle(s.washroom,s.players,now);
      case 'book': s.book=id; s.bookDrop=null;s.mystery.bookFound=true;addLog(s,'괴담 수첩을 주웠다.');return '수첩을 주웠다.';
      case 'east2': s.eastOpen=true;return '녹슨 빗장이 풀렸다. 비상계단을 걸어서 내려갈 수 있다.';
      case 'musicDoor': case 'musicRearDoor':return openMusic(s,id,key,now);
      case 'rescue': if(other?.trapped) {release(s,other,now); return '동료를 구출했다.';} return '';
      case 'mannequin':
        if(g.sealed) return '천 아래가 고요하다.';
        if(s.mode==='solo' && !g.stand) {g.stand=true;g.watched=true;g.due=0;return '예비 손전등을 받침대에 고정했다.';}
        if(s.mode==='coop' && (!other || !looking(s,other))) return '동료가 손전등을 켜고 모형을 지켜봐야 한다.';
        if(!g.installed) {
          if(!s.items.heart) return '가슴의 빈 홈에 뭔가 끼웠던 자국이 있다.';
          if(!s.mystery.chestPin)return '심장이 홈에서 미끄러진다. 표본 번호가 새겨진 황동 고정핀이 빠져 있다.';
          if(!s.mystery.stubDriver)return '핀 머리에 일자 홈이 있다. 짧은 드라이버가 있어야 가슴 안에서 돌릴 수 있다.';
          g.installed=true;return '일자드라이버로 황동 핀을 돌리자 심장이 맞물렸다. 이제 흰 천을 덮으세요.';
        }
        if(!s.items.cloth) return '모형의 어깨에 흰 실밥이 걸려 있다.';
        return returnForSecondDay(s,now);
      case 'metronome':
        if(!m.startedAt || m.sealed) return '메트로놈이 고요하다. 음악실 문고리를 살펴보세요.';
        if(m.steadyBy===id) {m.steadyBy=null;return '메트로놈을 놓았다.';}
        m.steadyBy=s.mode==='solo'?'stand':id; return '메트로놈의 박자를 붙잡았다.';
      case 'piano':{
        if(m.sealed) return '낡은 피아노가 잠들었다.';
        if(!m.startedAt) return '먼저 음악실 문고리를 잡으세요.';
        if(m.progress!==3) return '수첩에 적힌 세 음을 연주하세요.';
        const missing=mystery().missingSeal(s);
        if(missing)return missing;
        m.sealed=true;m.due=0;m.steadyBy=null;m.guardBy=null;m.guardSince=0;m.shadow=null;
        if(s.practice)s.phase='won';
        addLog(s,'피아노 뚜껑에 부적을 붙였다.');return s.practice?'음악실 봉인 연습 완료.':'음악실 봉인 완료. 1층 현관으로 돌아가세요.';
      }
      case 'exit':
        if(!g.sealed || !m.sealed) return s.day===1?'아직 과학실의 봉인이 남아 있다.':'음악실을 봉인하면 현관문이 열린다.';
        if(other && (other.trapped || room(other)!==S('exit').room)) return '동료도 현관에 모여야 한다.';
        s.phase='won';addLog(s,'봉인된 구교사에서 탈출했다.');return '탈출 성공.';
      default: return '가까이에 조사할 대상이 없다.';
    }
  }
  function applyPose(s,p,pose,now) {
    if(!pose || s.phase!=='active' || p.trapped) return true;
    if((pose.warp ?? 0)!==p.warp) return false;
    if(!Number.isFinite(pose.x)||!Number.isFinite(pose.z)) return false;
    const distance=dist(p,pose);
    if(distance===0) {
      if(pose.floor!==p.floor) return false;
    } else {
      const limit=Math.min(3.6,Math.max(.32,(now-p.movedAt)*.009+.22));
      if(distance>limit) return false;
      // Replay the physical path from the last accepted floor, including the handrails and landings.
      const reached=world().move(p.floor,p.x,p.z,pose.x-p.x,pose.z-p.z,s.eastOpen,s.washroom,now);
      if(reached.floor!==pose.floor || dist(reached,pose)>.045) return false;
      p.x=reached.x;p.z=reached.z;p.floor=reached.floor;
    }
    if(Number.isFinite(pose.yaw)) p.yaw=pose.yaw%(Math.PI*2);
    if(Number.isFinite(pose.pitch)) p.pitch=Math.max(-1.53,Math.min(1.53,pose.pitch));
    if(typeof pose.lamp==='boolean') p.lamp=pose.lamp;
    p.movedAt=now;return true;
  }
  function step(s,id,pose=null,action='',now=Date.now()) {
    const p=s.players[id];
    if(!p) return {notice:'참가자를 찾을 수 없습니다.',teleport:false};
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
    const notice=interact(s,id,key,action,now);
    return {notice,teleport:p.warp!==warp};
  }
  function canInspect(s,p,key){
    const spot=S(key);
    return spot && room(p)===spot.room && Number.isFinite(targetScore(s,p,key,spot));
  }
  const rules={create,createMusicPractice,addPlayer,context,objective,notes,step,tick,pitches,canInspect};
  root.RULES=rules;
  if(typeof module!=='undefined' && module.exports) module.exports=rules;
})(globalThis);
