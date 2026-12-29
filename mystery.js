/* Investigation progress shared by both players and by the standalone game. */
(function(root){
  'use strict';
  const w=()=>root.WORLD;
  const ragSpots=['ragRack','ragStall1','ragStall2'];
  const canRead=(s,p,key)=>p && !p.trapped && root.RULES.canInspect(s,p,key);
  const finds={
    chestPin:{day:1,room:'science',name:'황동 조각',notice:'표본 번호가 새겨진 황동 고정핀을 챙겼다.'},
    stubDriver:{day:1,room:'art',name:'물감 묻은 공구',notice:'물감이 묻은 짧은 일자드라이버를 챙겼다.'},
    sealLeft:{day:2,room:'empty2',name:'접힌 붉은 종이',notice:'접힌 종이를 폈다. 붉은 도장의 왼쪽 절반이 남아 있다.'},
    sealRight:{day:2,room:'broadcast',name:'찢긴 방송 기록',notice:'방송 조정대에서 오른쪽 부적 조각을 찾았다. 날짜 밑에 「2-B」라고 적혀 있다.'}
  };
  function findVisible(s,p,key,room){
    const find=finds[key];
    return find && s.day===find.day && room===find.room && s.mystery.bookFound && !s.mystery[key] &&
      (p.lamp || s.lights[room]);
  }
  function missingSeal(s){
    const {sealLeft,sealRight}=s.mystery;
    if(sealLeft && sealRight)return '';
    if(!sealLeft && !sealRight)return '뚜껑에 붉은 도장 자국이 있다. 한가운데가 찢긴 종이처럼 끊겼다.';
    return (sealLeft?'오른쪽':'왼쪽')+' 절반이 비어 있다. 도장 자국이 반쪽에서 끊겼다.';
  }
  function create(){
    return {bookFound:false,clockRead:false,deskRead:false,broadcastRead:false,knocks:0,knockBy:null,responseAt:0,
      knockX:0,knockZ:0,scareAt:0,answerAt:0,keyRevealed:false,keyTaken:false,cabinetOpen:false,
      ragSpot:ragSpots[Math.floor(Math.random()*ragSpots.length)],chalkNotes:[],mirrorNote:'',mirrorRead:false,
      chestPin:false,stubDriver:false,sealLeft:false,sealRight:false};
  }
  function mirrorVisible(s,p){
    return Boolean(s && p?.lamp && !s.lights.restroom && s.washroom?.taps.some(Boolean) && canRead(s,p,'mirrorCode'));
  }
  function chalkVisible(s,p){
    return Boolean(s?.day===2 && (p?.lamp || s.lights.music) && canRead(s,p,'chalkCode'));
  }
  function mirrorText(s){
    if(!s)return '';
    if(s.day===1)return '03번 칸 · 문 아래';
    const note=s.mystery.mirrorNote||s.mystery.visibleMirror||s.music.pattern[2];
    return note?'셋째 음  '+note:'';
  }
  function chalkText(s){
    if(s?.day!==2)return '';
    const m=s.mystery,notes=m.chalkNotes.length?m.chalkNotes:m.visibleChalk||s.music.pattern.slice(0,2);
    return notes.length?'첫째  '+notes[0]+'  ·  둘째  '+notes[1]:'';
  }
  function targets(s,p){
    const m=s.mystery,room=w().roomAt(p.floor,p.x,p.z)?.id;
    switch(room){
      case 'entrance':return s.day===1?['hallClock']:[];
      case 'class1a':return s.day===1?['deskMemo']:[];
      case 'broadcast':return s.day===1?['broadcastLog']:findVisible(s,p,'sealRight',room)?['sealRight']:[];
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
        if(s.day===1 && !s.items.cloth && (p.lamp || s.lights.restroom))keys.push(m.ragSpot);
        return keys;
      }
      default:return [];
    }
  }
  function label(s,key,p){
    const m=s.mystery;
    if(finds[key])return finds[key].name+' 줍기';
    if(key==='hallClock')return m.clockRead?'시계 밑의 경고 다시 읽기':'멈춘 괘종시계 살피기';
    if(key===m.ragSpot)return '흰 천 집어 들기';
    const labels={deskMemo:m.deskRead?'당번 쪽지 다시 읽기':'접힌 쪽지 펼치기',broadcastLog:m.broadcastRead?'숙직 일지 다시 읽기':'먹지 자국 살피기',
      heartCabinet:m.cabinetOpen?(s.items.heart?'빈 보관함 살피기':'심장 모형 꺼내기'):'보관함 자물쇠 살피기',
      stallKey:'문 밑의 열쇠 줍기',chalkCode:m.chalkNotes.length?'칠판의 두 음 다시 읽기':'분필 자국 살피기',
      mirrorCode:s.lights.restroom||!p?.lamp?'김 서린 거울 살펴보기':
        s.day===2?(m.mirrorNote?'거울의 셋째 음 다시 읽기':'거울에 남은 글씨 읽기'):'거울의 붉은 글씨 읽기'};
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
    if(elapsed<450)return '';
    // A teammate listening at the door must not disturb or extend this attempt.
    if(m.knockBy && m.knockBy!==p.id)return m.responseAt?'문 안쪽에서 누가 숨을 들이켰다.':'동료가 두드린 소리가 아직 울린다.';
    s.washKnockAt=now;
    if(!m.bookFound || !m.deskRead){
      if(elapsed<5000)disturb(m,now);
      return m.bookFound?'문에 「1-A 청소 당번」이라고 긁어 놓았다.':'문에 새겨진 무늬가 낯익다. 현관에서 본 수첩 표지에도 있었다.';
    }
    if(p.lamp || s.lights.restroom){
      disturb(m,now);
      return s.lights.restroom?'형광등 빛이 문 아래로 새자 발소리가 멀어졌다.':'손전등 불빛이 닿자 문틈의 그림자가 움츠러들었다.';
    }
    if(m.responseAt)return disturb(m,now);
    m.knocks++;m.knockBy=p.id;m.knockX=p.x;m.knockZ=p.z;
    if(m.knocks<3)return m.knocks===1?'똑.':'똑, 똑.';
    m.responseAt=now+2500;
    return '똑, 똑, 똑. 문 너머에서 숨소리가 들린다.';
  }
  function tick(s,now){
    const m=s.mystery;
    if(!m.knockBy || s.day!==1)return;
    const p=s.players[m.knockBy];
    const interrupted=!p || p.floor!==1 || p.trapped || p.lamp || s.lights.restroom;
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
    if(key==='washKnock')return knock(s,p,now);
    if(!label(s,key,p))return;
    if(key==='hallClock'){
      if(m.bookFound)m.clockRead=true;
      return '4시 44분. 「종이 울리면 복도에서 한 발짝도 떼지 마.」';
    }
    if(key==='mirrorCode'){
      if(!s.washroom.taps.some(Boolean) || !canRead(s,p,key))return '';
      if(s.lights.restroom)return '벽 스위치로 켠 형광등이 거울에 반사돼 획이 뭉개진다.';
      if(!p.lamp)return '손끝에 물기가 묻는다. 손전등 없이는 획이 구별되지 않는다.';
      if(s.day===1){
        if(!m.bookFound)return mirrorText(s)+' … 현관 벤치의 수첩에 옮길 수 있겠다.';
        m.mirrorRead=true;
        if(m.keyTaken)return '03번 칸에서 주운 열쇠에 약병 모양이 새겨져 있다.';
        if(m.keyRevealed)return '03번 칸 문 아래에서 금속이 반짝인다.';
        return m.deskRead?'03번 칸 · 문 아래. 번호 밑에 작은 주먹 자국이 있다.':'03번 칸 · 문 아래. 그 밑에 「1-A 청소 당번」이라고 적혀 있다.';
      }
    }
    if(!m.bookFound)return '현관 벤치에서 본 수첩이 있으면 이 흔적을 옮길 수 있겠다.';
    if(finds[key]){
      const room=w().roomAt(p.floor,p.x,p.z)?.id;
      if(!findVisible(s,p,key,room) || !canRead(s,p,key))return '';
      m[key]=true;
      return finds[key].notice;
    }
    switch(key){
      case 'deskMemo':
        if(!p.lamp && !s.lights.class1a)return '반으로 접힌 자리에 눌린 글씨가 어둠에 묻혀 있다.';
        m.deskRead=true;return '「수도를 잠그면 거울에 쓴 번호도 사라진다.」 젖은 쪽지를 수첩에 끼웠다.';
      case 'broadcastLog':
        if(!p.lamp && !s.lights.broadcast)return '먹지에 눌린 글씨가 어둠에 묻혀 있다.';
        m.broadcastRead=true;return m.keyTaken?'열쇠에 새긴 것과 같은 약병 그림이다. 옆에 흰 커튼 이야기가 적혀 있다.':'「심장 모형은 약품장에. 열쇠는 1-A 청소 당번에게.」 뒷장에 공구 대출 기록이 남아 있다.';
      case 'stallKey':
        if(m.keyRevealed && !m.keyTaken){m.keyTaken=true;return '03번 열쇠를 주웠다. 꼬리표에 약병 그림과 「숙직 일지 참조」가 보인다.';}
        return '';
      case 'heartCabinet':
        if(!m.keyTaken)return '약품장에 붙은 대출표에 「03 · 1-A 청소 당번」이 적혀 있다.';
        if(!m.cabinetOpen){m.cabinetOpen=true;return '열쇠를 돌렸다. 보관함 안에 심장 모형이 보인다.';}
        if(s.items.heart)return '보관함은 비어 있다.';
        s.items.heart=true;return '심장 모형을 꺼냈다. 뒷면의 좁은 홈에 파란 물감이 묻었다.';
      case 'chalkCode':
        if(!chalkVisible(s,p))return '';
        m.chalkNotes=s.music.pattern.slice(0,2);
        return m.mirrorNote?'거울에서 읽은 음 앞에 두 음이 딱 들어맞는다.':'두 음 아래 누가 적어 뒀다. 「마지막 하나는 물소리가 그치면 지워져.」';
      case 'mirrorCode':
        if(!mirrorVisible(s,p))return '';
        m.mirrorNote=s.music.pattern[2];
        return '거울의 셋째 음 「'+m.mirrorNote+'」을 기록했다. '+(m.chalkNotes.length?'수첩에 세 음이 모두 모였다.':'앞의 두 칸에는 분필 가루가 남아 있다.');
      default:
        if(key!==m.ragSpot || (!p.lamp && !s.lights.restroom) || s.items.cloth)return '';
        s.items.cloth=true;return '청소 당번이 두고 간 하얀 천을 주웠다.';
    }
  }
  // Notify the partner on a new entry only, without quoting the private notebook.
  function recorded(s,key){
    const c=s.mystery;
    switch(key){
      case 'hallClock':return c.clockRead;
      case 'deskMemo':return c.deskRead;
      case 'broadcastLog':return c.broadcastRead;
      case 'mirrorCode':return s.day===1?c.mirrorRead:Boolean(c.mirrorNote);
      case 'chalkCode':return c.chalkNotes.length===2;
      case 'stallKey':return c.keyTaken;
      case 'heartCabinet':return s.items.heart;
      case c.ragSpot:return s.items.cloth;
      default:return Boolean(finds[key] && c[key]);
    }
  }
  // Only the reader at the actual writing can see an undiscovered fragment.
  function view(s,id){
    const p=s.players[id],m=s.mystery;
    const visibleChalk=chalkVisible(s,p)?s.music.pattern.slice(0,2):[];
    const visibleMirror=s.day===2 && mirrorVisible(s,p)?s.music.pattern[2]:'';
    const complete=m.chalkNotes.length===2 && Boolean(m.mirrorNote);
    return {...s,mystery:{...m,visibleChalk,visibleMirror},
      music:{...s.music,pattern:complete && s.book===id?s.music.pattern:[]}};
  }
  root.MYSTERY={create,recorded,targets,label,use,tick,view,mirrorVisible,mirrorText,chalkVisible,chalkText,finds,missingSeal};
  if(typeof module!=='undefined' && module.exports)module.exports=root.MYSTERY;
})(globalThis);
