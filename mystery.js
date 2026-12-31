/* Investigation progress shared by both players and by the standalone game. */
(function(root){
  'use strict';
  const w=()=>root.WORLD;
  const ragSpots=['ragRack','ragStall1','ragStall2'];
  const canRead=(s,p,key)=>p && !p.trapped && root.RULES.canInspect(s,p,key);
  const finds={
    chestPin:{day:1,room:'science',name:'황동 조각',notice:'푸른 물감 자국이 남은 황동 고정핀을 챙겼다.'},
    stubDriver:{day:1,room:'art',name:'물감 묻은 공구',notice:'물감이 묻은 짧은 일자드라이버를 챙겼다.'},
    sealLeft:{day:2,room:'empty2',name:'접힌 붉은 종이',notice:'「마지막 교내 방송」. 숙직 선생님의 서명이 종이와 함께 찢겼다.'},
    sealRight:{day:2,room:'broadcast',name:'찢긴 방송 기록',notice:'접힌 곳에서 나뭇가루가 떨어졌다. 날짜 밑에 「2-B」라고 쓰여 있다.'}
  };
  function findVisible(s,p,key,room){
    const find=finds[key];
    return find && s.day===find.day && room===find.room && s.mystery.bookFound && !s.mystery[key] &&
      (p.lamp || s.lights[room]);
  }
  function missingSeal(s){
    const {sealLeft,sealRight,sealFit}=s.mystery;
    if(sealLeft && sealRight)return sealFit?'두 조각의 붉은 도장이 어긋났다. 획의 방향과 테두리의 높이가 눈에 밟힌다.':'';
    if(!sealLeft && !sealRight)return '뚜껑에 붉은 도장 자국이 있다. 한가운데가 찢긴 종이처럼 끊겼다.';
    return sealLeft?'오른쪽 절반이 비어 있다. 「마지막 교내 방송」 원고에 숙직실 도장이 반만 찍혀 있다.':
      '왼쪽 절반이 비어 있다. 남은 종이에는 「2-B · 판자로 막은 창」.';
  }
  const records={class1b:'rollBook',class1c:'rollTape',class2a:'rollTag'};
  const fragments=['rollBook','rollTag','rollTape'];
  const freshTape=()=>({track:16,motion:'',at:null});
  function newRoll(){
    const {roster}=w().nameTag;
    return {pupil:roster[Math.floor(Math.random()*roster.length)],letters:['','',''],seen:false,vent:false,released:false,retryAt:0,
      registerAt:null,tape:freshTape(),tag:{open:false,at:null}};
  }
  function rollReady(s,p){
    const r=s.mystery.roll;
    return s.day===2 && !s.practice && s.music.sealed && !r.released && r.letters.every(Boolean)
      && !p.lamp && s.book===p.id && s.tickAt>=r.retryAt;
  }
  function canReadRegister(s,p){
    return s.phase==='active' && !s.practice && s.mystery.bookFound && p && !p.away &&
      (p.lamp || s.lights.class1b) && canRead(s,p,'rollBook');
  }
  function register(s,p,key,now){
    const r=s.mystery.roll;
    if(key==='rollTag'){
      if(!s.mystery.bookFound)return '붉은 끈에 매달린 종잇조각. 현관 벤치에서 본 수첩의 표지와 같은 무늬다.';
      if(!p.lamp && !s.lights.class2a)return '젖은 천이 검게 달라붙었다. 불빛이 없으니 주머니의 끈도 안 보인다.';
      if(!canTurnTag(s,p))return '';
      // The first touch only frees the wet cover. Older saves have no tag.
      if(r.tag?.at==null)r.tag={open:false,at:now};
      return r.tag.open?'명찰이 펼쳐져 있다. 안감에 그림이 있다.':'주머니에서 물이 뚝뚝 떨어진다. 붉은 끈이 흔들릴 때마다 명찰이 조금씩 들린다.';
    }
    if(key==='rollTape'){
      if(!s.mystery.bookFound)return '녹음기에 붙은 종이와 현관 벤치의 수첩은 찢긴 자국이 같다.';
      if(!p.lamp && !s.lights.class1c)return '어둠 속에서 녹음기의 숫자와 단추가 구별되지 않는다.';
      if(s.practice || !canRead(s,p,key))return '';
      // The first inspection unlocks the shared controls without playing the tape.
      if(r.tape?.at==null)r.tape={...freshTape(),at:now};
      return '「1-B 출석 녹음　10번부터 16번까지, 번호 한 칸에 한 명.」 13번에만 붉은 밑줄이 두 개다.';
    }
    if(!s.mystery.bookFound)return '세 글자 중 하나만 남았다. 현관의 수첩에 옮겨 적을 수 있겠다.';
    if(key==='rollMirror'){
      r.seen=true;
      if(r.released)return '거울에 비친 복도에는 이제 아무도 없다.';
      if(now<r.retryAt)return '거울 속 입술이 아직 움직이고 있다.';
      if(!r.letters.every(Boolean))return '「13번, 이름을 돌려줘.」 유리 아래에 1-B, 1-C, 2-A가 긁혀 있다.';
      if(!s.music.sealed)return '거울 속 아이가 귀를 막고 있다. 「피아노가 멎으면 불러 줘.」';
      if(s.book!==p.id)return '세 글자가 적힌 수첩을 들고 와야겠다.';
      return '손전등 빛이 닿을 때마다 아이의 얼굴이 지워진다. 어둠 속에서만 내 목소리가 들리는 걸까?';
    }
    if(!p.lamp && !s.lights.class1b)return '너무 어둡다. 13번 줄에 이름이 남아 있는지 불빛 없이는 알 수가 없다.';
    if(!canReadRegister(s,p))return '';
    // A surname in an older save already counts as a completed inspection.
    if(!r.letters[0]){
      r.registerAt??=now;
      r.letters[0]=r.pupil[0];
    }
    if(r.released)return '13번 옆의 결석 표시가 사라지고 빨간 동그라미가 그려져 있다. 「출석」';
    return '13번은 「'+r.letters[0]+'」만 남았다. 빨간 화살표 끝에 카세트 도장이 찍혔다. 「1-C 방송반 · 출석 녹음 · 번호 한 칸에 한 명」';
  }
  function canTurnTag(s,p){
    return s.mystery.bookFound && !s.practice && canRead(s,p,'rollTag') && (p.lamp || s.lights.class2a);
  }
  function turnTag(s,p,action,now){
    const r=s.mystery.roll;
    if((action!=='tag:open' && action!=='tag:close') || r.tag?.at==null || !canTurnTag(s,p))return '';
    const open=action==='tag:open';
    if(r.tag.open===open)return '';
    r.tag={open,at:now};
    if(open)r.letters[1]=r.pupil[1];
    return '';
  }
  const voices={
    10:'「10번. 네.」 빈 교실에서 같은 대답이 한 박자 늦게 들린다.',
    11:'「11번.」 종이를 넘기다 누가 속삭인다. 「13번은 결석 처리해.」',
    12:'「12번. 네.」 다음 자리에서 책상을 두 번 친다.',
    14:'「14번.」 아이가 울먹인다. 「제 앞 번호는 왜 건너뛰세요?」',
    15:'「15번. 네.」 의자를 끌던 아이가 속삭인다. 「아까 내 앞에 빈자리가 하나 있었어.」',
    16:'「16번. 오늘도 한 명이 비네요.」 누군가 출석부를 거꾸로 넘긴다.'
  };
  function operateTape(s,p,motion,now){
    const r=s.mystery.roll,tape=r.tape;
    if(!['back','next','play'].includes(motion) || s.practice || !p || p.away || !s.mystery.bookFound ||
       tape?.at==null || !canRead(s,p,'rollTape'))return '';
    if(!p.lamp && !s.lights.class1c)return '녹음기 눈금이 안 보인다. 책상에 불빛이 필요하다.';
    const track=tape.track+(motion==='back'?-1:motion==='next'?1:0);
    if(track<10)return '딸깍. 10번 앞에는 투명한 테이프만 감겨 있다.';
    if(track>16)return '16번 뒤에서 릴이 걸렸다. 끝에 「13번 지우지 말 것」이라고 적혀 있다.';
    r.tape={track,motion,at:now};
    if(motion!=='play')return track+'번. '+(motion==='back'?'릴이 한 칸 거꾸로 돌았다.':'테이프가 한 칸 앞으로 감겼다.');
    if(track!==13)return voices[track];
    if(!s.eastOpen && r.letters[2])r.eastReplayed=true;
    r.letters[2]=r.pupil[2];
    const voice='「13번, …'+r.letters[2]+'!」 끝 글자만 들린다. 누군가 책상을 두 번 친다.';
    if(s.eastOpen)return voice;
    r.eastEchoAt=now;
    return voice+(s.eastLatch?.floor===1?' 릴이 멎자 아까 당긴 사슬이 같은 박자로 울린다.':
      ' 릴이 멎자 동쪽 벽 너머에서 쇠고리가 같은 박자로 울린다.');
  }
  const rollRetry='「네 쪽에서 읽는 이름이 내 쪽에서도 똑같이 보일까?」';
  function callName(s,p,answer,now){
    if(!rollReady(s,p))return '거울 속 아이가 입을 다물었다.';
    const r=s.mystery.roll;
    r.seen=true;
    if(answer!==r.letters.slice().reverse().join('')){
      r.retryAt=now+3800;
      return '입김이 목덜미에 닿았다. '+rollRetry;
    }
    r.released=true;r.releasedAt=now;
    return '「네.」 거울 속 아이가 손을 들었다. 현관에서 신발 한 켤레가 사라졌다.';
  }
  function rollLead(r,withRule=true){
    const [first,middle,last]=r.letters;
    if(!first)return '1-B 창가에선 바람이 불 때마다 출석부가 넘어가. 꼭 13번에서 멎어. 내 성은 아직 읽히니?';
    if(!last)return '1-C 복도 창에 귀를 대면 아직도 녹음기 돌아가는 소리가 나. '+(withRule?'번호 한 칸에 한 명씩 불렀지. ':'')+'13번에서 목소리가 왜 떨렸을까?';
    if(!middle)return '2-A 창가에서 마르지 않는 실내화 주머니는 내 거야. 붉은 끈을 묶던 날 명찰이 반으로 접혔어.';
    return r.released?'13번은 출석했다.':'피아노가 멎으면 수첩 넘기는 소리가 들려. 2층 음악실 앞 전신거울엔 불빛이 닿으면 내가 안 보여. 내 명찰에 그린 화살표… 내 이름도 기억나니?';
  }
  function rollNotes(s){
    const r=s.mystery.roll;
    if(s.practice||!r)return '';
    if(!r.seen && !r.vent && !r.trace && !r.shoes && r.tag?.at==null && r.tape?.at==null && !r.letters.some(Boolean) && !s.mystery.clockRead && !s.mystery.deskRead && !s.music.sealed)return '';
    const [a,b,c]=r.letters;
    if(r.released)return '마지막 출석 · 13번 '+r.letters.join('')+'　출석\n「네.」 작은 대답이 들리자 1-B 출석부에서 13번 옆의 ×가 ○로 바뀌었다.';
    const lines=['여백에 번진 글씨 · 13번　'+r.letters.map(v=>v||'□').join(' ')];
    if(r.vent)lines.push('2-B 사물함　손전등을 끄자 쪽지에 「1-B　13번」이 비쳤다. 누군가 번호에 빨간 동그라미를 쳤다.');
    if(r.trace)lines.push(r.shoes?'복도에서 본뜬 발자국. 젖은 실내화 밑창에도 같은 자리가 닳아 있다.':
      r.traceNight===2?'내가 멈춰도 젖은 발소리는 나를 지나쳐 갔다. 뒤축에 딱 한 줄이 비었다. 현관의 분실 실내화장 아래에도 물이 고여 있었다.':
      '하교 종이 멎자 젖은 발자국이 남았다. 뒤축에서 딱 한 줄이 비었다. 현관의 분실 실내화장에서도 물이 떨어진다.');
    if(r.shoes)lines.push('현관 13번 칸　왼쪽에 1-B, 오른쪽에 13. 이름을 지운 자리가 아직 젖어 있다.');
    if(a)lines.push('1-B 출석부　성만 남고 이름 두 글자는 긁혀 있다. 손도 대지 않은 빨간 연필이 13번에 동그라미를 두 번 쳤다. 화살표는 「1-C 방송반」 카세트 도장을 가리켰다.');
    if(!a && !c && r.tape?.at!=null)lines.push('1-C 녹음기　번호 한 칸에 한 명. 13번 아래에만 붉은 줄이 두 개다.');
    if(c)lines.push('1-C 방송반 테이프　13번을 부르는 목소리, 끝 글자 하나. 책상을 두 번 두드리자 녹음기 뒤에 「2-A」가 새겨졌다.');
    if(b)lines.push('2-A 실내화 주머니　가운데 글자만 남았다. 명찰에 그린 화살표를 거울 속 아이가 손가락으로 덧그린다.');
    else if(r.tag?.at!=null && (!a||!c))lines.push('2-A 실내화 주머니　젖은 붉은 끈이 흔들릴 때마다 명찰 안쪽에 글씨가 비친다.');
    lines.push('「'+rollLead(r)+'」');
    return lines.join('\n');
  }
  const pullWarning='「고리에 손을 댄 건 한 번인데, 같은 곡이 네 번. 네 번째 곡이 끝나고도 난 문밖으로 못 나갔다.」';
  function pullLead(s){
    return s.mode==='coop'?'「너랑 나뿐이었잖아. 근데 문틈에 얼굴이 하나 더 있었어. 그 애 눈에 네 불빛이 비쳤어.」':
      '「건반에서 손을 떼도 손끝이 떨려. 창가의 추가 멎었던 그 한 박자만 빼고.」';
  }
  function pullLit(s,p){
    return p.lamp || (s.lights.music && w().roomAt(p.floor,p.x,p.z)?.id==='music');
  }
  // Bit zero is the leftmost circuit. The two end switches have one neighbour.
  const paFlips=[0b0011,0b0111,0b1110,0b1100];
  // XORs of two or three distinct switches. Omit solved, one-press and four-press boards.
  const paStarts=[4,13,15,9,11,2,10,8,1,5];
  function mixerAvailable(s,p){
    return s?.day===2 && s.phase==='active' && !s.practice && !s.music.startedAt && !s.music.sealed &&
      p?.floor===1 && !p.away && !p.trapped && p.z>w().spots.paMixer.targetZ;
  }
  function canMix(s,p){
    return mixerAvailable(s,p) && (p.lamp || s.lights.broadcast) && canRead(s,p,'paMixer');
  }
  function inspectMixer(s,p,now){
    if(!mixerAvailable(s,p) || !canRead(s,p,'paMixer'))return '';
    if(!p.lamp && !s.lights.broadcast)return '스위치가 만져진다. 어두워서 계기판의 눈금이 보이지 않는다.';
    if(!s.mystery.pa){
      const mask=paStarts[Math.floor(Math.random()*paStarts.length)];
      s.mystery.pa={mask,revision:0,last:-1,previous:mask,at:now,usedAt:null};
    }
    const pa=s.mystery.pa;
    if(pa.usedAt!=null)return '퓨즈가 까맣게 탔다. 스위치가 움직이지 않는다.';
    return pa.mask?'네 회선 아래에 스위치가 하나씩 달렸다. 불이 켜진 회선에서 잡음이 샌다.':'계기판이 전부 멎었다. 스피커에 작은 울림만 남아 있다.';
  }
  function switchCircuit(s,p,action,now){
    const pa=s.mystery.pa,match=/^pa:(0|[1-9]\d*):([0-3])$/.exec(action);
    if(!match || !pa?.mask || pa.usedAt!=null || +match[1]!==pa.revision ||
       !Number.isSafeInteger(pa.revision+1) || !canMix(s,p))return '';
    const last=+match[2],mask=pa.mask^paFlips[last];
    s.mystery.pa={...pa,mask,previous:pa.mask,last,revision:pa.revision+1,at:now};
    return mask?'딸깍. 옆 회선의 바늘도 함께 움직였다.':'네 회선의 불이 모두 꺼졌다. 스피커에서 피아노 한 음이 짧게 울렸다.';
  }
  function create(){
    return {bookFound:false,clockRead:false,deskRead:false,paneAt:null,paneRead:false,broadcastRead:false,knocks:0,knockBy:null,responseAt:0,
      knockX:0,knockZ:0,scareAt:0,answerAt:0,keyRevealed:false,keyTaken:false,cabinetOpen:false,cabinetAt:null,
      ragSpot:ragSpots[Math.floor(Math.random()*ragSpots.length)],chalkAt:null,chalkNotes:[],mirrorAt:null,mirrorNote:'',mirrorRead:false,mirrorKnockAt:null,
      chestPin:false,stubDriver:false,sealLeft:false,sealRight:false,pullRead:false,pa:null,roll:newRoll()};
  }
  function mirrorVisible(s,p){
    return Boolean(s && p?.lamp && !s.lights.restroom && s.washroom?.taps.some(Boolean) && canRead(s,p,'mirrorCode'));
  }
  function mirrorWet(s){
    return s.day===1 && !s.practice && !s.lights.restroom && s.washroom.taps.some(Boolean);
  }
  // Share only the instant the glass was read. The three taps and two replies
  // are a demonstration, isolated from the real latch and its sound events.
  function mirrorBeat(s,clock=s?.tickAt){
    const m=s?.mystery;
    if(!Number.isFinite(m?.mirrorKnockAt) || !m.mirrorRead || !m.bookFound ||
       s.phase!=='active' || !mirrorWet(s))return null;
    return glassPattern(clock-m.mirrorKnockAt);
  }
  // Only a finished observation leaves an impression on the paper. Re-reading
  // does not need running water, and never sends a knock to the real door.
  function mirrorMemory(s,id,age=0){
    const m=s?.mystery,p=s?.players?.[id];
    if(!p || p.away || p.trapped || s.book!==id || s.practice || s.day!==1 ||
       s.phase!=='active' || !m?.bookFound || !m.mirrorRead || m.glassReplies!==true)return null;
    return glassPattern(age);
  }
  function glassPattern(age){
    if(!(age>=0 && age<6300))return null;
    const ease=(a,b)=>{
      const t=Math.max(0,Math.min(1,(age-a)/(b-a)));
      return t*t*(3-2*t);
    };
    const hand=ease(0,700)*(1-ease(4480,5400));
    const knocks=Math.max(0,Math.min(3,1+Math.floor((age-950)/700)));
    const hit=950+700*Math.min(2,Math.max(0,Math.round((age-950)/700)));
    const strike=ease(hit-210,hit)*(1-ease(hit,hit+270));
    const {replyDelay,replyLead}=w().washroom;
    const first=2350+replyDelay-replyLead[0],second=2350+replyDelay-replyLead[1];
    const replies=age<first?0:age<second?1:2;
    const left=ease(first,first+90)*(1-ease(4520,5900));
    const right=ease(second,second+90)*(1-ease(4930,6300));
    return {age,knocks,replies,strike,hand,left,right};
  }
  function chalkVisible(s,p){
    return Boolean(s?.day===2 && (p?.lamp || s.lights.music) && canRead(s,p,'chalkCode'));
  }
  function mirrorText(s){
    if(!s)return '';
    if(s.day===1)return '03번 칸 · 문 아래';
    const note=s.mystery.mirrorNote;
    return note?'셋째 음  '+note:'셋째 음  □';
  }
  function canWipe(s,p){
    return s.day===2 && !s.practice && s.mystery.bookFound && !s.mystery.mirrorNote && mirrorVisible(s,p);
  }
  function wipe(s,p,index,now){
    if(!canWipe(s,p) || !Number.isInteger(index) || index<0 || index>4)return '';
    const glass=s.washroom, bit=1<<index;
    if(glass.cleared & bit)return '';
    glass.cleared=(glass.cleared|bit)&31;
    if(glass.cleared!==31)return '';
    glass.printAt=now;
    // The last tap can drain long before a partner returns to the music room.
    s.mystery.mirrorAt=now;
    s.mystery.mirrorNote=s.music.pattern[2];
    return '거울의 셋째 음 「'+s.mystery.mirrorNote+'」을 기록했다. '+
      (s.mystery.chalkNotes.length?'수첩에 세 음이 모두 모였다.':'두 칸이 남았다. 작은 칠판 그림이 보인다.');
  }
  function chalkText(s){
    if(s?.day!==2)return '';
    const m=s.mystery,notes=m.chalkNotes.length?m.chalkNotes:m.visibleChalk||s.music.pattern.slice(0,2);
    return notes.length?'첫째  '+notes[0]+'  ·  둘째  '+notes[1]:'';
  }
  function facesPane(p,reading=false){
    if(!p || p.trapped || p.away || p.floor!==1 || w().roomAt(1,p.x,p.z)?.id!=='class1a')return false;
    const pane=w().spots.dutyPane,dx=pane.targetX-p.x,dz=pane.targetZ-p.z,dy=pane.targetY-1.59;
    const d=Math.hypot(dx,dy,dz),tilt=p.pitch||0;
    return dz>.12 && d<(reading?2.12:3.4) && dz/d>.51 &&
      (Math.cos(tilt)*(Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz)+Math.sin(tilt)*dy)>d*(reading?.93:.957);
  }
  function paneReady(s){
    const m=s.mystery;
    return s.day===1 && !s.practice && m.deskRead && m.paneAt!=null && s.tickAt-m.paneAt>=w().spots.dutyPane.readAfter;
  }
  // The close-up and the notebook transcribe the same paper. Anything the
  // player sees afterwards (the hand, the stall number) is a separate entry.
  const clockWarning='「종이 울리는 동안 복도에서 한 발을 내디뎠다. 뒤에서도 한 발.」';
  const papers={
    deskMemo:{
      text:'화장실 수도는 아직도 샌다. 거울에 쓴 번호가 또 지워졌다. 김이 서리면 내 글씨 밑에 누가 쓴 숫자가 올라온다.',
      margin:'형광등이 깜빡인 그 짧은 틈에만 읽을 수 있었다. 숙직실에서 빌린 열쇠가 사라졌다. 걸음을 멈추면 등 뒤에서 한 번 더 짤랑거린다.'
    },
    broadcastLog:{
      text:'21:40　흰 커튼 안에서 심장 뛰는 소리가 난다는 신고. 침대 두 곳 모두 비어 있음. 소리는 유리문 너머에서 들림.',
      margin:'22:10　교구 한 점 임시 보관. 인수란에 약병 도장. 열쇠 반납란에는 1-A 김서윤의 이름을 썼다 지운 흔적.',
      loans:['황동 핀　해골 표본을 옮긴 날부터 한 개 부족. 유리 기구 사이로 굴러가는 소리만 들었다고 함.',
        '일자드라이버　이젤 수리용으로 대출. 반납란에 파란 지문만 남아 있음.']
    }
  };
  function paneTrace(s){
    return {ragStall1:'유리에 그려진 문에는 01. 그 밑에 흰 천을 접은 모양이 남았다.',
      ragStall2:'흰 천 그림 위로 문 하나가 떠오른다. 물방울 사이로 02가 읽힌다.',
      ragRack:'대걸레 그림의 긴 자루를 따라 물이 흘렀다. 끝에 흰 천 모양만 뽀얗다.'}[s.mystery.ragSpot];
  }
  const fibers={
    ragRack:{memory:'흰 실에 회색 올이 섞여 있었다.',
      note:'흰 실에 뻣뻣한 회색 올이 꼬여 있다. 대걸레를 빨고 나면 양동이에 남던 올이다.',
      margin:'툭. 벽에 기대 둔 나무 자루가 타일에 부딪혔다.'},
    ragStall1:{memory:'물방울 소리가 한 번 더 났다.',
      note:'바닥에 끊어진 흰 실이 붙어 있다. 세면대 쪽 타일에 유난히 많다.',
      margin:'똑. 수도에서 물이 한 방울 떨어지자 바로 옆 칸에서 같은 소리가 났다.'},
    ragStall2:{memory:'한쪽 빗장만 울리지 않았다.',
      note:'물방울에 흰 실이 둥글게 말렸다. 손끝으로 건드리자 문턱 너머 물까지 떨린다.',
      margin:'철컥, 철컥. 양옆의 빗장이 울렸다. 그 사이의 문만 조용하다.'}
  };
  function threadVisible(s,p){
    return s.day===1 && !s.practice && s.mystery.keyTaken && !s.items.cloth && (p.lamp || s.lights.restroom);
  }
  function targets(s,p){
    const m=s.mystery,room=w().roomAt(p.floor,p.x,p.z)?.id;
    if(!s.practice && records[room])return [records[room]];
    if(!s.practice && room==='corridor2')return ['rollMirror'];
    switch(room){
      case 'entrance':{
        const keys=s.day===1?['hallClock']:[];
        if(!s.practice && m.bookFound && !m.roll.released)keys.push('rollShoes');
        return keys;
      }
      case 'class1a':return s.day!==1?[]:paneReady(s)&&facesPane(p,true)?['deskMemo','dutyPane']:['deskMemo'];
      case 'broadcast':{
        if(s.day===1)return ['broadcastLog'];
        const keys=findVisible(s,p,'sealRight',room)?['sealRight']:[];
        if(mixerAvailable(s,p))keys.push('paMixer');
        return keys;
      }
      case 'science':return findVisible(s,p,'chestPin',room)?['chestPin']:[];
      case 'art':return findVisible(s,p,'stubDriver',room)?['stubDriver']:[];
      case 'empty2':return findVisible(s,p,'sealLeft',room)?['sealLeft']:[];
      case 'infirmary':return s.day===1?['heartCabinet']:[];
      case 'music':return chalkVisible(s,p)?['chalkCode']:[];
      case 'restroom':{
        const keys=[];
        // Wet glass can always be examined. Only the right light reveals its writing.
        if(s.washroom.taps.some(Boolean))keys.push('mirrorCode');
        if(s.day===1 && m.keyRevealed && !m.keyTaken)keys.push('stallKey');
        if(threadVisible(s,p))keys.push('looseThread');
        if(s.day===1 && !s.items.cloth && (p.lamp || s.lights.restroom))keys.push(m.ragSpot);
        return keys;
      }
      default:return [];
    }
  }
  const cabinetDelay=1400;
  function cabinetMoving(s,now=s.tickAt){
    const m=s.mystery;
    return m.cabinetOpen && Number.isFinite(m.cabinetAt) && now-m.cabinetAt<cabinetDelay;
  }
  function label(s,key,p){
    const m=s.mystery;
    if(key==='paMixer')return m.pa?'방송실 차단기 다시 보기':'방송실 차단기 살펴보기';
    if(key==='pullNote')return m.pullRead?'연습 쪽지 다시 읽기':'문고리 옆 쪽지 읽기';
    if(finds[key])return finds[key].name+' 줍기';
    if(fragments.includes(key))return ({rollBook:'13번 출석부 펼치기',rollTape:'방송반 녹음기 살펴보기',rollTag:'실내화 주머니 살펴보기'})[key];
    if(key==='rollMirror')return rollReady(s,p)?'13번의 이름 부르기':'전신거울 살피기';
    if(key==='wetTrace')return '마지막 발자국 살펴보기';
    if(key==='looseThread')return m.threadRead?'실밥 다시 보기':'젖은 실밥 살펴보기';
    if(key==='rollShoes')return '젖은 실내화 살펴보기';
    if(key==='hallClock')return m.clockRead?'시계 밑의 경고 다시 읽기':'멈춘 괘종시계 살피기';
    if(key==='dutyPane'){
      if(!p?.lamp)return '유리창에 남은 자국 살피기';
      return m.paneRead?'손자국 다시 읽기':'유리창의 손자국 읽기';
    }
    if(key===m.ragSpot)return '흰 천 집어 들기';
    const labels={deskMemo:m.deskRead?'당번 쪽지 다시 읽기':'접힌 쪽지 펼치기',broadcastLog:m.broadcastRead?'숙직 일지 다시 읽기':'먹지 자국 살피기',
      heartCabinet:!m.cabinetOpen?(m.keyTaken?'03번 열쇠로 약품장 열기':'보관함 자물쇠 살피기'):
        cabinetMoving(s)?'움직이는 받침 살펴보기':s.items.heart?'교구 대출표 다시 보기':'심장 모형 꺼내기',
      stallKey:'문 밑의 열쇠 줍기',chalkCode:m.chalkNotes.length?
        (m.mirrorNote?'칠판의 세 음 다시 읽기':'칠판의 두 음 다시 읽기'):'분필 자국 살피기',
      mirrorCode:s.lights.restroom||!p?.lamp?'김 서린 거울 살펴보기':
        s.day===2?(m.mirrorNote?'거울의 셋째 음 다시 읽기':'거울에 서린 김 닦기'):'거울의 붉은 글씨 읽기'};
    return labels[key];
  }
  function resetKnocks(m){
    m.knocks=0;m.knockBy=null;m.responseAt=0;
  }
  function disturb(m,now){
    m.scareAt=now;resetKnocks(m);
    return '안쪽에서 문짝이 크게 흔들렸다. 소리가 가라앉았다.';
  }
  function knock(s,p,now){
    const m=s.mystery;
    if(s.day!==1 || m.keyRevealed){
      if(s.washKnockAt!==null && now-s.washKnockAt<3000)return '';
      s.washKnockAt=now;return '문을 두드렸다.';
    }
    const elapsed=s.washKnockAt===null?Infinity:now-s.washKnockAt;
    // A teammate listening at the door must not disturb or extend this attempt.
    if(m.knockBy && m.knockBy!==p.id)return m.responseAt?'문 안쪽에서 누가 숨을 들이켰다.':'동료가 두드린 소리가 아직 울린다.';
    if(elapsed<450)return m.knocks && !m.responseAt?'너무 빨랐다. 고리가 아직 제자리로 돌아오지 않았다.':'';
    s.washKnockAt=now;
    if(!m.bookFound || !(m.deskRead || m.mirrorRead)){
      if(elapsed<5000)disturb(m,now);
      return m.bookFound?'문에 「1-A 청소 당번」이라고 긁어 놓았다.':'문에 새겨진 무늬가 낯익다. 현관에서 본 수첩 표지에도 있었다.';
    }
    if(p.lamp || s.lights.restroom){
      disturb(m,now);
      return s.lights.restroom?'형광등 빛이 문 아래로 새자 발소리가 멀어졌다.':'손전등 불빛이 닿자 문틈의 그림자가 움츠러들었다.';
    }
    if(m.responseAt){
      disturb(m,now);
      return '한 번 더 두드리자 안쪽이 조용해졌다. 처음부터 아무도 없었던 것처럼.';
    }
    m.knocks++;m.knockBy=p.id;m.knockX=p.x;m.knockZ=p.z;
    if(m.knocks<3)return m.knocks===1?'똑.':'똑, 똑.';
    m.responseAt=now+w().washroom.replyDelay;
    return '똑, 똑, 똑. 손을 뗐는데도 안쪽에서 고리가 움직인다.';
  }
  function tick(s,now){
    const m=s.mystery;
    // Keep the notebook entry even if someone clears the glass permanently.
    if(m.mirrorKnockAt!=null){
      if(!mirrorWet(s))m.mirrorKnockAt=null;
      else if(!m.glassReplies && now>=m.mirrorKnockAt+2350+w().washroom.replyDelay-w().washroom.replyLead[1])m.glassReplies=true;
    }
    // Reading can take as long as needed. Only a look back into the pane
    // from inside 1-A starts the shared encounter.
    if(s.day===1 && !s.practice && m.deskRead && m.paneAt==null &&
      Object.values(s.players).some(p=>facesPane(p)))m.paneAt=now;
    if(s.day===2 && !s.practice && m.bookFound && m.chalkAt==null && !m.chalkNotes.length &&
      Object.values(s.players).some(p=>!p.away && p.floor===2 && chalkVisible(s,p)))m.chalkAt=now;
    if(!m.knockBy || s.day!==1)return;
    const p=s.players[m.knockBy];
    const interrupted=!p || p.away || p.floor!==1 || p.trapped || p.lamp || s.lights.restroom;
    const moved=p?Math.hypot(p.x-m.knockX,p.z-m.knockZ):Infinity;
    if(!m.responseAt){
      // Let a partial rhythm fade quietly. Only the reply requires absolute stillness.
      if(interrupted || moved>.65 || now-s.washKnockAt>=5000)resetKnocks(m);
      return;
    }
    if(interrupted || moved>.13){
      disturb(m,now);return;
    }
    if(now>=m.responseAt){
      resetKnocks(m);m.answerAt=now;m.keyRevealed=true;
    }
  }
  function use(s,p,key,now){
    const m=s.mystery;
    if(key==='paMixer')return inspectMixer(s,p,now);
    if(key==='pullNote'){
      if(!pullLit(s,p))return '연필 자국이 깊다. 손전등 불빛에 비스듬히 비치면 읽힐 텐데.';
      m.pullRead=true;return pullWarning;
    }
    if(key==='washKnock')return knock(s,p,now);
    if(!label(s,key,p))return;
    if(key==='rollMirror'||fragments.includes(key))return register(s,p,key,now);
    if(key==='dutyPane'){
      if(!paneReady(s) || !facesPane(p,true))return '';
        if(!p.lamp)return '유리 안쪽에 세 줄이 남았다. 손전등 없이는 그 사이가 보이지 않는다.';
      if(!m.bookFound)return '현관 벤치의 수첩에 이 그림을 옮길 수 있겠다.';
      m.paneRead=true;
      if(s.items.cloth)return '챙긴 흰 천과 똑같은 모양이다. 그 옆에 세 줄의 물기가 흐른다.';
      return paneTrace(s);
    }
    if(key==='wetTrace'){
      if(m.roll.trace)return '';
      if(!p.lamp)return '바닥에 물기가 남았다. 손전등을 비춰 보자.';
      m.roll.trace=true;m.roll.traceAt=now;m.roll.traceNight=s.day;
      return m.roll.shoes?'발자국을 본떴다. 수첩 별지에서 실내화 밑창과 비교해 보자.':
        '뒤축에 한 줄이 비었다. 현관의 분실 실내화 중에 이런 신발이 있었을까?';
    }
    if(key==='rollShoes'){
      if(!p.lamp && !s.lights.entrance)return '다른 실내화는 말랐는데 이 한 켤레만 젖어 있다. 빛이 필요하다.';
      m.roll.shoes=true;
      return '1-B, 13번. 지워진 이름 아래로 물이 떨어진다.';
    }
    if(key==='hallClock'){
      if(m.bookFound)m.clockRead=true;
      return '4시 44분. '+clockWarning;
    }
    if(key==='mirrorCode'){
      if(!s.washroom.taps.some(Boolean) || !canRead(s,p,key))return '';
      if(s.lights.restroom)return '벽 스위치로 켠 형광등이 거울에 반사돼 획이 뭉개진다.';
      if(!p.lamp)return '손끝에 물기가 묻는다. 손전등 없이는 획이 구별되지 않는다.';
      if(s.day===1){
        if(!m.bookFound)return mirrorText(s)+' … 현관 벤치의 수첩에 옮길 수 있겠다.';
        if(!m.mirrorRead && !s.practice)m.mirrorKnockAt=now;
        m.mirrorRead=true;
        if(m.keyTaken)return '03번 칸에서 주운 열쇠에 약병 모양이 새겨져 있다.';
        if(m.keyRevealed)return '03번 칸 문 아래에서 금속이 반짝인다.';
        return m.deskRead?'03번 칸 · 문 아래. 이게 서윤이의 글씨 밑에 있던 숫자다.':'03번 칸 · 문 아래. 그 밑에 「1-A 청소 당번」이라고 적혀 있다.';
      }
    }
    if(!m.bookFound)return '현관 벤치에서 본 수첩이 있으면 이 흔적을 옮길 수 있겠다.';
    if(finds[key]){
      const room=w().roomAt(p.floor,p.x,p.z)?.id;
      if(!findVisible(s,p,key,room) || !canRead(s,p,key))return '';
      m[key]=true;
      // The shared find clears either pupil's slip, even if their partner picked it up.
      if(key==='chestPin'||key==='stubDriver'){
        for(const pupil of Object.values(s.players))if(pupil.slip===key)delete pupil.slip;
      }
      if((key==='sealLeft'||key==='sealRight') && m.sealLeft && m.sealRight){
        // Only a new second pickup needs assembly. Older paired saves have no fit.
        m.sealFit={dy:key==='sealLeft'?2:-2,turned:true,revision:0};
        return missingSeal(s);
      }
      return finds[key].notice;
    }
    switch(key){
      case 'deskMemo':
        if(!p.lamp && !s.lights.class1a)return '반으로 접힌 자리에 눌린 글씨가 어둠에 묻혀 있다.';
        m.deskRead=true;return papers.deskMemo.text;
      case 'broadcastLog':
        if(!p.lamp && !s.lights.broadcast)return '먹지에 눌린 글씨가 어둠에 묻혀 있다.';
        m.broadcastRead=true;return papers.broadcastLog.text;
      case 'stallKey':
        if(m.keyRevealed && !m.keyTaken){m.keyTaken=true;return m.broadcastRead?'03번 열쇠다. 숙직 일지의 약병 도장과 똑같은 그림이 새겨져 있다.':'03번 열쇠를 주웠다. 꼬리표에 약병 그림과 「숙직 일지 참조」가 보인다.';}
        return '';
      case 'looseThread':
        if(!threadVisible(s,p) || !canRead(s,p,key))return '';
        m.threadRead=true;
        return fibers[m.ragSpot].note;
      case 'heartCabinet':
        if(!m.keyTaken)return '약병 그림 옆에 「교구 보관　03」. '+(
          m.mirrorRead?'세면대 거울에 번진 번호와 같다.':
          m.deskRead?'서윤이가 잃어버린 열쇠가 여기에 맞을까?':
          m.broadcastRead?'숙직 일지의 인수란에 찍힌 그림과 같다.':
          '1-A 청소 당번도 이 자물쇠를 열어 봤을까?');
        if(!m.cabinetOpen){
          m.cabinetOpen=true;m.cabinetAt=now;
          return '열쇠를 돌리자 약품장 안에서 무언가 두 번 뛰었다.';
        }
        if(cabinetMoving(s,now))return '받침이 저절로 밀려 나온다. 아직 손이 닿지 않는다.';
        if(s.items.heart)return '교구를 받치던 자리에 파란 물감이 말라붙어 있다.';
        s.items.heart=true;return '심장을 꺼내고 뒤에 꽂힌 교구 대출표를 수첩에 베껴 뒀다.';
      case 'chalkCode':
        if(!chalkVisible(s,p))return '';
        m.chalkNotes=s.music.pattern.slice(0,2);
        return m.mirrorNote?'셋째 칸에 거울에서 읽은 음이 붉게 남았다. 세 음이 나란히 이어진다.':
          '셋째 칸에 세면대 그림이 떠오른다. 분필로 그린 거울 안쪽에만 물기가 맺혔다.';
      case 'mirrorCode':
        if(!mirrorVisible(s,p))return '';
        if(!m.mirrorNote)return '누군가 손끝으로 유리를 긁었다. 그 자리를 따라 김을 닦으면 뭐가 남을까?';
        return '거울의 셋째 음 「'+m.mirrorNote+'」. '+(m.chalkNotes.length?'수첩에 세 음이 모두 모였다.':'앞의 두 칸에는 분필 가루가 남아 있다.');
      default:
        if(key!==m.ragSpot || (!p.lamp && !s.lights.restroom) || s.items.cloth)return '';
        s.items.cloth=true;return '청소 당번이 두고 간 하얀 천을 주웠다.';
    }
  }
  // Notify the partner on a new entry only, without quoting the private notebook.
  function recorded(s,key){
    const c=s.mystery;
    if(fragments.includes(key))return Boolean(c.roll.letters[fragments.indexOf(key)]);
    if(key==='rollMirror')return c.roll.seen;
    switch(key){
      case 'pullNote':return Boolean(c.pullRead);
      case 'hallClock':return c.clockRead;
      case 'wetTrace':return c.roll.trace;
      case 'rollShoes':return c.roll.shoes;
      case 'deskMemo':return c.deskRead;
      case 'dutyPane':return c.paneRead;
      case 'broadcastLog':return c.broadcastRead;
      case 'paMixer':return Boolean(c.pa);
      case 'mirrorCode':return s.day===1?c.mirrorRead:Boolean(c.mirrorNote);
      case 'chalkCode':return c.chalkNotes.length===2;
      case 'stallKey':return c.keyTaken;
      case 'looseThread':return Boolean(c.threadRead);
      case 'heartCabinet':return s.items.heart;
      case c.ragSpot:return s.items.cloth;
      default:return Boolean(finds[key] && c[key]);
    }
  }
  function traceRecord(s){
    const r=s?.mystery?.roll;
    if(!r?.trace || r.released || s.practice)return null;
    return {key:'wetTrace',title:'젖은 발자국',from:r.traceNight===2?'둘째 밤　/　앞질러 간 발자국':'4:44 하교 종　/　복도의 마지막 발자국',
      note:'바닥에서 종이를 떼자 찬물이 손목까지 흘렀다. 뒤축에서 두 번째 줄만 하얗게 비어 있다.',
      lead:r.shoes?'실내화를 뒤집어 보니 밑창 한쪽만 유난히 닳았다. 비어 있는 줄이 어디였지?':
        '현관의 분실 실내화장에 이 자국을 남긴 신발이 있을까?'};
  }
  function shoeRecord(s){
    const r=s.mystery.roll;
    return {key:'rollShoes',title:'젖은 실내화',from:'현관　/　분실 실내화장 13번',
      note:'왼쪽에는 1-B, 오른쪽에는 13. 한 켤레만 흠뻑 젖어 있다. 고무 밑창을 만지니 손끝에 물이 고인다.',
      lead:r.trace?'복도에서 본뜬 발자국이 있다. 실내화를 뒤집어 보자.':
        '뒤집어서 두 뒤축을 비교해 보자. 복도에서 같은 자국을 본 적이 있나?'};
  }
  // The finder can inspect the tag immediately. Reopening the notebook
  // still requires holding it, and uses the same record at the current bell phase.
  const keyReference='「숙직 일지 참조」';
  function keyRecord(s){
    if(s.day!==1 || s.practice || !s.mystery.keyTaken)return null;
    const c=s.mystery,b=s.bell;
    const inspect='마지막 발자국만 손전등 빛에 젖은 종이처럼 비친다.';
    let backLead;
    if(!b)backLead='「종이 멎은 뒤에도 '+inspect+'」';
    else if(s.tickAt<b.ringAt)backLead='스피커에서 잡음이 난다. 곧 종이 울린다. 내 발소리가 복도에 너무 크게 울린다.';
    else if(s.tickAt<b.endAt)backLead='아직 종이 울린다. 시선만 돌렸는데 복도에 젖은 발자국이 한 줄 더 생겼다.';
    else if(c.roll.trace)backLead='종이 멎었다. 종이에 본뜬 발자국에서 젖은 실내화 냄새가 난다.';
    else backLead=Object.values(b.paths||{}).some(path=>path.stoppedAt==null)?
      '종이 멎었다. 복도에 물기가 남아 있다. '+inspect:'종이 멎었다. 이제 복도를 걸어도 된다.';
    return {key:'stallKey',title:'03번 열쇠',from:'화장실　/　세 번째 칸',reference:keyReference,
      note:'낡은 가죽표에 십자가가 그려진 약병과 숫자 03이 찍혀 있다. 아래에 작은 글씨로 '+keyReference+'.',
      lead:c.cabinetOpen?'약품장 문을 연 열쇠다. 문에 붙어 있던 교구 보관표에도 같은 그림이 있었다.':
        c.broadcastRead?'일지의 흰 커튼과 이 약병 그림. 둘 다 어디서 본 적이 있다.':'밤새 학교를 지키는 선생님은 어디에서 일지를 썼을까?',
      backNote:'4:44　「종이 울린 10초 동안 복도에선 내 발소리만 두 겹이었다. 방 안에서는 늘 한 사람 몫이었는데.」',
      backLead};
  }
  // Only recorded finds are available for re-examination. The second night
  // uses a new set of evidence even though day-one flags survive a save.
  const toolSlips=[
    {key:'chestPin',title:'황동 핀',place:'과학실',hint:'해골 표본 이동 중 분실 · 유리 기구 소리'},
    {key:'stubDriver',title:'일자드라이버',place:'미술실',hint:'이젤 수리 · 손잡이에 묻은 파란 물감'}
  ];
  // Only the assignments live on the players. The slips never grant a tool,
  // prevent a pickup, or give the reader access to another notebook page.
  function loanSlip(s,id){
    if(!s || s.phase!=='active' || s.day!==1 || s.practice || !s.mystery.cabinetOpen ||
       !s.items.heart || s.science.installed || !Object.hasOwn(s.players,id))return null;
    const pupil=s.players[id];
    if(!pupil || pupil.trapped)return null;
    const rows=toolSlips.map(row=>({...row,room:finds[row.key].room,done:Boolean(s.mystery[row.key])}));
    const assigned=p=>rows.find(r=>!r.done && r.key===p?.slip)?.key||'';
    return {mine:assigned(pupil),peer:assigned(s.players[id==='p1'?'p2':'p1']),rows};
  }
  function takeSlip(s,id,action){
    const card=loanSlip(s,id);
    if(!card)return '';
    if(action==='slip:drop'){
      delete s.players[id].slip;
      return card.mine?'배치도에서 쪽지를 뗐다.':'';
    }
    const row=card.rows.find(r=>action==='slip:'+r.key);
    if(!row)return '';
    if(row.done)return '이미 챙긴 공구다.';
    if(row.key===card.peer)return '동료가 먼저 가져간 쪽지다.';
    if(row.key===card.mine)return '';
    s.players[id].slip=row.key;
    return '배치도에 '+row.place+' 쪽지를 끼웠다.';
  }
  function loanCard(s){
    const m=s.mystery;
    const pin=m.chestPin?'황동 핀을 챙겼다.':'황동 핀 한 점. 해골 표본을 옮긴 날 분실.';
    const driver=m.stubDriver?'일자드라이버를 챙겼다.':'일자드라이버 한 점. 이젤 수리 후 미반납.';
    return {key:'loanCard',title:'교구 대출표',from:'보건실　/　03번 약품장',note:pin+' '+driver,
      lead:s.science.installed?'가슴은 닫혔다. 모형의 어깨에 흰 실밥이 남았다.':
        m.chestPin&&m.stubDriver?'심장을 뒤집었을 때 보인 파란색과 같은 색이다.':
        '드라이버 그림 아래 「이젤 수리 · 청색 얼룩」. 표를 쥔 내 손까지 파랗게 물들었다.'};
  }
  function sealRecord(s){
    if(s?.day!==2 || s.practice)return null;
    const c=s.mystery;
    if(c.sealLeft && c.sealRight){
      const pair={key:'sealPair',from:'2-B　/　숙직실'};
      if(c.sealFit)return {...pair,title:'찢긴 부적',note:'찢긴 자리에서 붉은 테두리와 글자의 획이 끊긴다.',
        lead:c.sealFit.turned?'한쪽 글씨만 거꾸로 매달려 있다.':
          '글씨는 바로 섰다. 붉은 테두리는 찢긴 자리에서 어긋난다.'};
      return {...pair,title:'맞댄 부적',note:'찢긴 자국이 꼭 맞는다. 서로 다른 방에 있던 종이 위로 한 글자가 이어졌다. 봉할 봉, 封.',
        lead:s.music.sealed?'피아노 위에 부적을 붙인 뒤로는 아무 소리도 들리지 않았다.':
          s.music.progress===3?'건반이 멎자 뚜껑에 번진 자국. 부적 뒷면에도 같은 무늬가 있다.':'뒷면의 피아노 그림 아래에 손때가 짙다.'};
    }
    if(c.sealLeft)return {key:'sealLeft',title:'부적 왼쪽',from:'2-B　/　폐교실',
      note:'「마지막 교내 방송」. 붉은 도장 아래에 숙직 선생님의 서명이 남았다.',
      lead:'뒷장까지 눌러 쓴 글씨다. 서명 끝에 숙직실 도장이 반쯤 남아 있다.'};
    if(c.sealRight)return {key:'sealRight',title:'부적 오른쪽',from:'숙직실　/　방송 조정대',
      note:'날짜 밑에 「2-B」가 선명하다. 창문 그림 위에 「판자로 막은 창」이라고 적혀 있다.',
      lead:'접힌 자리에서 가느다란 나무 가시가 손에 박혔다.'};
    return null;
  }
  function evidence(s,id){
    if(s.book!==id || s.practice || s.phase!=='active')return [];
    const c=s.mystery,items=[];
    const add=(key,title,from,note,lead)=>items.push({key,title,from,note,lead});
    if(s.day===1){
      const fitted=s.science.installed;
      if(s.items.heart && !fitted)add('heart','심장 모형','보건실　/　교구 보관함',
        '금색 선을 따라 손가락을 옮기자 플라스틱 속에서 무언가 한 번 뛰었다. 뒤쪽에 차가운 쇠가 만져진다.',
        '뒷면의 금속판을 살펴보자.');
      if(c.cabinetOpen && s.items.heart)items.push(loanCard(s));
      if(c.keyTaken)items.push(keyRecord(s));
      if(c.chestPin)add('chestPin','황동 핀','과학실　/　복도 쪽 실험대',
        '둥근 머리를 옆으로 돌려 보니 깊은 일자 홈이 있다. 나사산 위로 파란 물감이 한 줄 남았다.',
        fitted?'파란 선을 잇자 모형 안에서 심장 소리가 멎었다.':
        c.stubDriver?'드라이버 끝에도 같은 파란색이 묻어 있다. 두 개를 함께 쓴 흔적이다.':
        '십자드라이버로는 헛돌겠다. 파란 물감을 쓰던 사람에게 일자 공구가 있었을까?');
      if(c.stubDriver)add('stubDriver','일자드라이버','미술실　/　창가 작업대',
        '손바닥 안에 쏙 들어오는 짧은 자루. 납작한 날과 손잡이에 파란 물감이 굳어 있다.',
        fitted?'모형 가슴 안에 겨우 들어갔다. 긴 자루였다면 돌릴 수 없었을 거야.':
        c.chestPin?'황동 핀 머리의 홈과 날의 폭이 같다. 가슴 안쪽처럼 좁은 곳에서도 돌릴 수 있겠다.':
        c.broadcastRead?'숙직 일지에 함께 적힌 황동 핀에도 이 날이 들어갈까?':'누가 이 공구를 빌려 갔을까? 교구 대출 기록이 숙직 일지에 남아 있을지도 모른다.');
    }else{
      const seal=sealRecord(s);
      if(seal)items.push(seal);
    }
    return items;
  }
  // The two excerpts are deliberately independent of the hint ladder. Only
  // an actual observation can supply a page. No answer key or future room
  // state is read here, even when a peer hands over the notebook mid-read.
  const connections={
    'desk-log':'서윤이는 빌린 걸 잃어버렸다고 했다. 그런데 반납란에서 서윤이 이름을 지운 사람은 누구지?',
    'desk-glass':'거울에 쓴 번호는 지워졌다고 했다. 그 아래 남은 글씨는 누가 썼을까?',
    'clock-desk':'가만히 있어야 들리는 소리와, 걸을 때만 들리는 소리. 둘 다 내 뒤에서 났다.',
    'desk-window':'수도에서 샌 물은 아래로 흐를 텐데, 복도 유리엔 왜 손가락 너비로 자국이 남았을까?',
    'glass-window':'둘 다 유리에 남은 자국이다. 손가락이 먼저 닿은 자리와 나중에 번진 자리가 다르다.',
    'glass-key':'문 아래에 적힌 건 칸 번호였을까, 열쇠 번호였을까?',
    'desk-thread':'청소 일지에 남은 하얀 올. 당번이 쓰던 천이 어디에 걸려 찢어졌을까?',
    'desk-key':'서윤이의 이름을 읽자 주머니 속 열쇠가 짤랑거렸다. 나는 가만히 있었는데.',
    'desk-linen':'서윤이의 청소 일지에는 이 천을 빤 날만 적혀 있다. 돌려준 날은 전부 비었다.',
    'glass-thread':'물기 속에 남은 글씨는 문 아래에서 끊겼다. 타일에 붙은 실은 거기서부터 시작한다.',
    'glass-log':'유리 너머에 누가 있었을까. 거울에 번진 손자국도, 침대에서 들린 소리도 내 쪽에서 났다.',
    'linen-thread':'실밥을 잘린 끝에 대 보았다. 자수 사이에 빠진 한 땀이 꼭 맞는다.',
    'linen-window':'유리에 그려진 모양 그대로 접었더니 수놓은 꽃이 반으로 갈라졌다.',
    'heart-linen':'이 천을 덮어 보니 피아노 자수가 심장 바로 위에 놓인다. 천 너머로도 박동이 전해진다.',
    'key-linen':'황동 이빨 사이에 끼인 하얀 올. 천 한 귀퉁이에도 같은 간격으로 이가 빠져 있다.',
    'heart-key':'가죽표의 약병 도장과 유리문 안쪽의 도장. 잉크가 지워진 모서리까지 똑같다.',
    'card-key':'가죽표와 대출표에 찍힌 03. 이 열쇠를 빌려준 사람은 공구도 같이 적어 뒀을까?',
    'card-log':'일자드라이버는 미반납인데 반납란에 지장이 찍혔다. 공구를 돌려주지 않고 왜 지장만 찍었지?',
    'card-heart':'대출표에 적힌 대로 구멍에서 선이 끊겼다. 물감이 마를 때 여기에 뭐가 끼워져 있었을까?',
    'card-linen':'어깨에 걸린 실밥 한 올. 천 가장자리에 풀린 올도 이만큼 길다.',
    'card-pin':'해골 표본을 옮긴 날 잃어버린 핀이다. 그런데 왜 뼈에는 없는 파란 금이 그어져 있지?',
    'card-driver':'이젤을 고칠 때 묻은 물감일까? 손잡이에 굳은 파란 얼룩이 대출표 그림과 꼭 맞는다.',
    'driver-heart':'금속판에 남은 파란 금 위에 드라이버를 놓았다. 손잡이에 묻은 물감은 아직 덜 말랐다.',
    'key-thread':'가죽표를 꿰맨 실은 갈색이다. 열쇠를 감쌌던 게 따로 있었을까?',
    'thread-window':'창에 그려진 천 모서리도 이렇게 풀려 있었다. 그 옆 그림을 어디서 봤더라?',
    'key-log':'두 약병 그림이 꼭 맞는다. 그런데 한밤중에 흰 커튼 뒤에서 뛰던 건 누구 심장이지?',
    'clock-key':'발소리가 두 겹이 된 건 복도에서뿐이다. 종이 울릴 때 내가 한 걸음도 떼지 않으면?',
    'heart-log':'침대는 비어 있었다. 일지에 적힌 소리가 유리문 안에서 나던 바로 그 박동일까?',
    'heart-pin':'구멍에서 끊긴 파란 금과 둥근 머리의 금. 한 번에 그은 선이라면 원래 각도가 있을 거야.',
    'driver-pin':'핀의 홈은 하나, 날도 하나. 파란 물감은 두 사람이 따로 묻힌 걸까?',
    'driver-log':'이젤을 고치던 손에 묻은 파랑이 손잡이와 반납란에 같이 남았다.',
    'log-pin':'해골 표본을 옮긴 날 사라진 게 이 작은 금속 조각이었구나.',
    'cloth-left':'자수와 종이를 맞대 보니 갈라진 꽃잎 한쪽만 남는다. 서명 나머지는 원고에 남았을까?',
    'cloth-right':'천 위에서 끊긴 꽃잎이 도장 가장자리에 이어진다. 도장 틈의 가루는 분필보다 거칠다.',
    'left-right':'날짜의 높이가 어긋난다. 글씨를 읽는 쪽에서 찢긴 획부터 맞춰 볼까?',
    'chalk-last':'거울에 남은 글씨와 칠판 끝의 붉은 글씨. 마지막 획이 똑같이 아래로 흘러내렸다.',
    'chalk-handle':'세 칸짜리 악보와 네 번 반복된 연주. 네 번째는 음표를 세는 숫자가 아니었구나.',
    'handle-last':'맨 끝 물방울은 문고리에 손을 댄 모양으로 번졌다. 유리 건너에서도 내 손을 잡았을까?',
    'chalk-cloth':'천에 수놓은 피아노에도 건반 사이로 분필 가루가 끼어 있었다.',
    'cloth-handle':'금이 간 꽃잎 한 장. 그날 문을 잡았던 손에도 빨간 실이 감겨 있었다.',
    'pa-right':'방송 원고 끝에 남은 네 개의 점. 차단기 눈금 간격과 같다.',
    'chalk-pa':'칠판의 음을 흉내 내자 움직이지 않던 바늘 하나가 가늘게 떨렸다.',
    'handle-pa':'문고리를 잡은 손, 스피커 옆에 얹은 손. 두 아이가 떨어져서 같은 떨림을 느꼈다.',
    'pa-tape':'텅 빈 방송실에서 들린 잡음을 녹음 중에도 들었다. 그때부터 누군가 듣고 있었다.',
    'register-tag':'출석부 한 줄에 패인 자국이 명찰의 접힌 선과 딱 맞는다. 이름을 반으로 접은 건 누구였지?',
    'tag-tape':'녹음 속 아이가 대답하기 직전, 천을 펼치는 소리. 실내화 주머니를 열 때 난 소리다.',
    'mirror-tape':'녹음기에서 이름을 부르자 거울 속 입술이 먼저 움직였다. 대답은 들리지 않았다.',
    'mirror-register':'출석부의 동그라미를 거울에 비춰 봤다. 빈자리에 누군가 손을 들고 있다.',
    'shoe-tag':'주머니 끈에 난 매듭이 한쪽 실내화 끈에만 남아 있다. 같은 아이가 묶은 걸까?',
    'tape-trace':'책상을 두드린 박자를 따라 걷다 멈췄다. 한 번은 내 발소리가 아니었다.',
    'clock-trace':'시곗바늘이 멈춘 시각에 내 발자국도 멎었다. 그런데 한 줄은 더 이어졌다.',
    'key-trace':'가죽표의 젖은 모서리에 복도 바닥의 줄무늬가 거꾸로 찍혀 있다.',
    'latch-register':'출석부를 두 번 눌러 그린 자국. 비상계단의 사슬이 떨던 간격이 손끝에 남는다.',
    'register-tape':'출석부에 그린 동그라미 두 개. 책상을 친 소리도 두 번이었다.',
    'latch-tape':'쇠고리가 부딪힌 간격까지 같다. 테이프의 잡음이라면 벽 너머에서 울릴 리 없는데.',
    'register-shoe':'출석부에서 긁어낸 줄과 한 짝씩 갈라 쓴 반, 번호가 겹친다.',
    'shoe-trace':'종이를 뒤꿈치에 맞대면 어느 쪽 실내화에만 똑같은 빈 줄이 남을까?',
    'mirror-tag':'명찰의 화살표를 유리에 비추면 시작점도 같은 쪽일까?'
  };
  function compareRecords(s,id,selection=[]){
    const pages=[],empty={pages,selected:[],thought:''};
    if(s.book!==id || s.phase!=='active' || s.practice || !s.players[id] || s.players[id].away)return empty;
    const c=s.mystery,r=c.roll;
    const record=(seen,key,title,text)=>{if(seen)pages.push({key,title,text});};
    if(s.day===1){
      record(c.deskRead,'desk','당번 쪽지','서윤 · 거울에 쓴 번호가 지워졌다. 숙직실에서 빌린 열쇠는 잃어버렸는데 멈추면 뒤에서 짤랑거린다.');
      record(c.paneRead,'window','복도 유리',c.paneRead && paneTrace(s));
      record(c.mirrorRead,'glass','세면대 거울','김이 서린 유리. 「03번 칸 · 문 아래」');
      record(c.clockRead,'clock','괘종시계','4시 44분. '+clockWarning);
      record(c.keyTaken,'key','03번 열쇠','약병 아래 '+keyReference+'. 뒤에는 종이 울릴 때 복도에서 겹친 발소리.');
      record(c.threadRead,'thread','젖은 실밥',c.threadRead && fibers[c.ragSpot]?.note);
      record(s.items.cloth,'linen','흰 천','흰 올이 풀린 자리에 피아노 한 대와 갈라진 꽃잎이 수놓여 있다.');
      const card=c.cabinetOpen && s.items.heart;
      record(c.broadcastRead,'log','숙직 일지','흰 커튼과 빈 침대. 약병 도장 옆에 쓰다 지운 김서윤의 이름.'+
        (card?' 이젤 수리용 공구 반납란엔 파란 지문 하나.':''));
      // The original ink remains readable after either tool has been recovered.
      record(card,'card','교구 대출표','03　황동 핀 분실 · 일자드라이버 미반납. 아래에는 심장 뒷면의 파란 선과 모형 어깨의 흰 실밥.');
      record(s.items.heart,'heart','심장 뒷면','금속판 위에서 파란 금이 구멍을 만나 끊겼다.');
      record(c.chestPin,'pin','황동 핀','둥근 머리에 일자 홈, 나사산에 묻은 파란 물감.');
      record(c.stubDriver,'driver','드라이버','납작한 날과 짧은 손잡이에 같은 파란 물감.');
    }else if(!s.music.sealed){
      record(s.items.cloth,'cloth','흰 천의 자수','피아노 곁에서 반으로 갈라진 붉은 꽃잎.');
      record(c.sealLeft,'left','왼쪽 조각','찢긴 도장과 서명. 「마지막 교내 방송」');
      record(c.sealRight,'right','오른쪽 조각','도장 틈에 낀 나뭇가루. 접힌 자리에 「2-B」.');
      // If the mirror was wiped first, the board never drew a washbasin.
      record(c.chalkNotes.length===2,'chalk','칠판',c.mirrorNote?
        '흰 분필로 쓴 두 음. 맨 끝 한 칸만 붉게 젖어 있다.':'앞의 두 칸에 흰 분필 자국. 끝에는 수도꼭지와 거울 그림.');
      record(c.mirrorNote,'last','거울에 쓴 음',c.chalkNotes.length?
        '김을 닦아 내자 유리 안쪽에 한 음만 남았다.':'유리 안쪽에 남은 한 음. 그 옆에 작은 칠판이 그려져 있다.');
      record(c.pullRead,'handle','문고리 쪽지','손을 댄 건 한 번. 같은 곡이 네 번.');
      if(c.pa)record(true,'pa','차단기',c.pa.usedAt!=null?'틀린 음이 울린 순간 퓨즈가 검게 탔다.':
        c.pa.mask?'스위치 하나에 옆 바늘이 따라 움직인다.':'바늘이 모두 누웠다. 잡음 사이로 피아노가 한 번 울렸다.');
    }
    if(!r.released){
      record(r.trace,'trace','본뜬 발자국','뒤축에서 두 번째 줄, 고무가 닿지 않은 자리.');
      record(r.shoes,'shoe','실내화','왼쪽에 1-B, 오른쪽에 13. 젖은 밑창 한쪽이 닳았다.');
      record(r.letters[0],'register','출석부','13번의 이름을 긁어내고 빨간 동그라미를 두 번 그렸다.');
      record(r.letters[2],'tape','출석 녹음','13번을 부른 뒤 책상을 두 번 두드렸다.');
      record(r.eastEchoAt!=null && (r.latchSeen || s.eastLatch?.floor===1),'latch','비상계단','사슬에 걸린 고리. 벽 너머에서 철컥, 철컥.');
      record(r.letters[1],'tag','명찰','붉은 끈 아래 접힌 면. 이름 옆에 그린 화살표.');
      record(r.seen,'mirror','전신거울','거울 속 아이. 「이름을 돌려줘.」');
    }
    const selected=pages.filter(p=>selection.includes(p.key)).slice(0,2);
    if(selected.length===1){
      const first=selected[0].key;
      for(const page of pages)page.linked=Object.hasOwn(connections,[first,page.key].sort().join('-'));
    }
    let thought='';
    if(selected.length===2){
      const key=selected.map(p=>p.key).sort().join('-');
      thought=key==='left-right' && !c.sealFit?'모서리를 맞추자 도장 하나가 이어졌다. 꽃잎 사이로 피아노 그림이 비친다.':connections[key]||'겹치는 자국이 없다. 한 장만 바꿔 볼까?';
    }
    return {pages,selected,thought};
  }
  // Only the reader at the actual writing can see an undiscovered fragment.
  function view(s,id){
    const p=s.players[id],m=s.mystery;
    const visibleChalk=chalkVisible(s,p)?s.music.pattern.slice(0,2):[];
    const visibleMirror=s.day===2 && mirrorVisible(s,p)?m.mirrorNote:'';
    const complete=m.chalkNotes.length===2 && Boolean(m.mirrorNote);
    const {pupil,letters,registerGlyph,...rest}=m.roll;
    const revealed=s.book===id?letters:letters.map(v=>v?'■':'');
    if(letters[0] && canReadRegister(s,p))rest.registerGlyph=letters[0];
    // A nearby reader can see the physical lining, even without the book.
    if(rest.tag?.open && canTurnTag(s,p))rest.tag={...rest.tag,glyph:letters[1]};
    return {...s,mystery:{...m,roll:{...rest,letters:revealed},visibleChalk,visibleMirror},
      music:{...s.music,sealCode:m.sealLeft&&m.sealRight&&!m.sealFit?s.music.sealCode:undefined,
        pattern:complete && s.book===id?s.music.pattern:[]}};
  }
  root.MYSTERY={create,recorded,targets,label,use,tick,view,evidence,shoeRecord,traceRecord,keyRecord,sealRecord,mirrorVisible,mirrorText,canWipe,wipe,chalkVisible,chalkText,finds,missingSeal,papers,paneTrace,pullWarning,pullLead,pullLit,
    newRoll,rollNotes,rollLead,rollReady,rollRetry,callName,operateTape,turnTag,cabinetDelay,cabinetMoving,loanCard,loanSlip,takeSlip,mirrorBeat,compareRecords,
    canMix,switchCircuit,fibers,threadVisible,clockWarning,mirrorMemory};
  if(typeof module!=='undefined' && module.exports)module.exports=root.MYSTERY;
})(globalThis);
