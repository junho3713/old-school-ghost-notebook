/* Investigation progress shared by both players and by the standalone game. */
(function(root){
  'use strict';
  const w=()=>root.WORLD;
  const ragSpots=['ragRack','ragStall1','ragStall2'];
  const canRead=(s,p,key)=>p && !p.trapped && root.RULES.canInspect(s,p,key);
  const finds={
    chestPin:{day:1,room:'science',name:'황동 고정핀',notice:'표본 번호가 새겨진 황동 고정핀을 챙겼다.'},
    stubDriver:{day:1,room:'art',name:'짧은 일자드라이버',notice:'물감이 묻은 짧은 일자드라이버를 챙겼다.'},
    sealLeft:{day:2,room:'empty2',name:'왼쪽 부적 조각',notice:'접힌 종이를 폈다. 붉은 도장의 왼쪽 절반이 남아 있다.'},
    sealRight:{day:2,room:'broadcast',name:'오른쪽 부적 조각',notice:'방송 조정대에서 오른쪽 부적 조각을 찾았다. 날짜 밑에 「2-B」라고 적혀 있다.'}
  };
  function findVisible(s,p,key,room){
    const find=finds[key];
    return find && s.day===find.day && room===find.room && s.mystery.bookFound && !s.mystery[key] &&
      (p.lamp || s.lights[room]);
  }
  function missingSeal(s){
    const {sealLeft,sealRight}=s.mystery;
    if(sealLeft && sealRight)return '';
    if(!sealLeft && !sealRight)return '뚜껑에 끊어진 도장 자국이 있다. 부적의 양쪽 조각이 필요하다.';
    return (sealLeft?'오른쪽':'왼쪽')+' 부적 조각이 비어 있다. 찢긴 도장의 짝을 찾아야 한다.';
  }
  function create(){
    return {bookFound:false,deskRead:false,broadcastRead:false,knocks:0,knockBy:null,responseAt:0,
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
        if(s.day===1 && !s.items.cloth && p.lamp)keys.push(m.ragSpot);
        return keys;
      }
      default:return [];
    }
  }
  function label(s,key,p){
    const m=s.mystery;
    if(finds[key])return finds[key].name+' 줍기';
    if(key===m.ragSpot)return '흰 천 집어 들기';
    const labels={deskMemo:m.deskRead?'당번 쪽지 다시 읽기':'접힌 쪽지 펼치기',broadcastLog:m.broadcastRead?'숙직 일지 다시 읽기':'먹지 자국 살피기',
      heartCabinet:m.cabinetOpen?(s.items.heart?'빈 보관함 살피기':'심장 모형 꺼내기'):'보관함 자물쇠 살피기',
      stallKey:'문 밑의 열쇠 줍기',chalkCode:'칠판의 두 음 기록하기',
      mirrorCode:s.lights.restroom||!p?.lamp?'김 서린 거울 살펴보기':
        s.day===2?(m.mirrorNote?'거울의 셋째 음 다시 읽기':'거울의 셋째 음 기록하기'):'거울의 붉은 글씨 읽기'};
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
    s.washKnockAt=now;
    if(!m.bookFound || !m.deskRead){
      if(elapsed<5000)disturb(m,now);
      return m.bookFound?'문에 긁힌 글씨가 있다. 「1-A 청소 당번만 두드릴 것」':'문틈에 수첩 표지와 똑같은 문양이 있다. 현관 벤치에서 봤다.';
    }
    if(p.lamp || s.lights.restroom){
      disturb(m,now);
      return s.lights.restroom?'문 아래로 형광등 빛이 샌다. 벽 스위치를 끄자.':'문 너머에서 속삭인다. 「네 손전등도 꺼.」';
    }
    if(m.responseAt || (m.knockBy && m.knockBy!==p.id))return disturb(m,now);
    m.knocks++;m.knockBy=p.id;
    if(m.knocks<3)return '똑. ('+m.knocks+'/3)';
    m.knockX=p.x;m.knockZ=p.z;m.responseAt=now+2500;
    return '세 번째 노크가 잦아든다. 가만히 기다리자.';
  }
  function tick(s,now){
    const m=s.mystery;
    if(!m.responseAt || s.day!==1)return;
    const p=s.players[m.knockBy];
    if(!p || p.floor!==1 || p.trapped || p.lamp || s.lights.restroom || Math.hypot(p.x-m.knockX,p.z-m.knockZ)>.13){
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
    if(key==='mirrorCode'){
      if(!s.washroom.taps.some(Boolean) || !canRead(s,p,key))return '';
      if(s.lights.restroom)return '형광등이 반사돼 글씨가 지워진다. 벽의 불을 끄고 손전등만 비추자.';
      if(!p.lamp)return '김 위에 손가락 자국이 있다. 손전등을 켜서 비춰 보자.';
      if(s.day===1){
        if(!m.bookFound)return mirrorText(s)+' … 현관 벤치의 수첩에 옮길 수 있겠다.';
        m.mirrorRead=true;
        if(m.keyTaken)return '03번 칸에서 주운 열쇠에 약병 모양이 새겨져 있다.';
        if(m.keyRevealed)return '03번 칸 문 아래에서 금속이 반짝인다.';
        return m.deskRead?'03번 칸 · 문 아래. 당번 쪽지에 적힌 대로 두드려 보자.':'03번 칸 · 문 아래. 그 밑에 「1-A 청소 당번」이라고 적혀 있다.';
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
        if(!p.lamp)return '잉크가 바랬다. 쪽지에 손전등을 비추자.';
        m.deskRead=true;return '「화장실 거울은 물이 흘러야 읽혀.」 노크 규칙은 수첩에 옮겼다.';
      case 'broadcastLog':
        if(!p.lamp && !s.lights.broadcast)return '먹지에 눌린 글씨가 어둠에 묻혀 있다.';
        m.broadcastRead=true;return m.keyTaken?'일지의 약병 그림이 03번 열쇠와 같다. 흰 커튼 뒤 약품장을 찾아보자.':'「심장은 약품장에. 열쇠는 청소 당번에게.」 옆에 1-A라고 적혀 있다.';
      case 'stallKey':
        if(m.keyRevealed && !m.keyTaken){m.keyTaken=true;return '03번 열쇠를 주웠다. 꼬리표에 약병 그림과 「숙직 일지 참조」가 보인다.';}
        return '';
      case 'heartCabinet':
        if(!m.keyTaken)return '약품장에 붙은 대출표에 「03 · 1-A 청소 당번」이 적혀 있다.';
        if(!m.cabinetOpen){m.cabinetOpen=true;return '열쇠를 돌렸다. 보관함 안에 심장 모형이 보인다.';}
        if(s.items.heart)return '보관함은 비어 있다.';
        s.items.heart=true;return '보관함에서 심장 모형을 꺼냈다.';
      case 'chalkCode':
        if(!chalkVisible(s,p))return '';
        m.chalkNotes=s.music.pattern.slice(0,2);
        return m.mirrorNote?'칠판의 두 음과 거울의 끝 음이 이어졌다. 수첩에서 순서를 확인하자.':'두 음 밑의 낙서. 「끝 음은 1층 세면대 위에. 물을 틀어 봐.」';
      case 'mirrorCode':
        if(!mirrorVisible(s,p))return '';
        m.mirrorNote=s.music.pattern[2];
        return '거울의 셋째 음 「'+m.mirrorNote+'」을 기록했다. '+(m.chalkNotes.length?'수첩에 세 음이 모두 모였다.':'앞의 두 음은 피아노 뒤 칠판에 있다.');
      default:
        if(key!==m.ragSpot || !p.lamp || s.items.cloth)return '';
        s.items.cloth=true;return '청소 당번이 두고 간 하얀 천을 주웠다.';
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
  root.MYSTERY={create,targets,label,use,tick,view,mirrorVisible,mirrorText,chalkVisible,chalkText,finds,missingSeal};
  if(typeof module!=='undefined' && module.exports)module.exports=root.MYSTERY;
})(globalThis);
