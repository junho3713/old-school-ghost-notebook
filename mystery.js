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
    sealRight:{day:2,room:'broadcast',name:'오른쪽 부적 조각',notice:'방송 조정대에서 오른쪽 부적 조각을 거뒀다. 가장자리에 녹음 일자가 찍혀 있다.'}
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
      ragSpot:ragSpots[Math.floor(Math.random()*ragSpots.length)],chalkNotes:[],mirrorNote:'',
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
    if(s.day===1)return '셋째 칸 · 발밑';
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
        if(mirrorVisible(s,p))keys.push('mirrorCode');
        if(s.day===1 && m.keyRevealed && !m.keyTaken)keys.push('stallKey');
        if(s.day===1 && !s.items.cloth && p.lamp)keys.push(m.ragSpot);
        return keys;
      }
      default:return [];
    }
  }
  function label(s,key){
    const m=s.mystery;
    if(finds[key])return finds[key].name+' 줍기';
    if(key===m.ragSpot)return '흰 천 집어 들기';
    const labels={deskMemo:m.deskRead?'당번 쪽지 다시 읽기':'접힌 쪽지 펼치기',broadcastLog:m.broadcastRead?'숙직 일지 다시 읽기':'먹지 자국 살피기',
      heartCabinet:m.cabinetOpen?(s.items.heart?'빈 보관함 살피기':'심장 모형 꺼내기'):'보관함 자물쇠 살피기',
      stallKey:'문 밑의 열쇠 줍기',chalkCode:'칠판의 두 음 기록하기',mirrorCode:s.day===2?'거울의 음 기록하기':'거울의 글씨 읽기'};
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
    if(!m.bookFound || !m.deskRead)return elapsed<5000?disturb(m,now):'똑. 안에서 대답이 없다.';
    if(m.responseAt || p.lamp || s.lights.restroom || (m.knockBy && m.knockBy!==p.id))return disturb(m,now);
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
    if(!label(s,key))return;
    if(key==='mirrorCode' && s.day===1)return mirrorText(s);
    if(!m.bookFound)return '흔적이 금세 흐려진다. 옮겨 적을 것이 필요하다.';
    if(finds[key]){
      const room=w().roomAt(p.floor,p.x,p.z)?.id;
      if(!findVisible(s,p,key,room) || !canRead(s,p,key))return '';
      m[key]=true;
      return finds[key].notice;
    }
    switch(key){
      case 'deskMemo':
        if(!p.lamp)return '잉크가 바랬다. 쪽지에 손전등을 비추자.';
        m.deskRead=true;return '당번 쪽지의 세 번 노크와 청소 기록을 수첩에 옮겼다.';
      case 'broadcastLog':
        if(!p.lamp && !s.lights.broadcast)return '먹지에 눌린 글씨가 어둠에 묻혀 있다.';
        m.broadcastRead=true;return '먹지에 남은 글씨를 옮겼다. 마지막 줄에는 열쇠 그림이 있다.';
      case 'stallKey':
        if(m.keyRevealed && !m.keyTaken){m.keyTaken=true;return '차가운 열쇠를 주웠다. 꼬리표에 희미하게 03이 남아 있다.';}
        return '';
      case 'heartCabinet':
        if(!m.keyTaken)return '낡은 보관함은 잠겨 있다. 열쇠가 필요하다.';
        if(!m.cabinetOpen){m.cabinetOpen=true;return '열쇠를 돌렸다. 보관함 안에 심장 모형이 보인다.';}
        if(s.items.heart)return '보관함은 비어 있다.';
        s.items.heart=true;return '보관함에서 심장 모형을 꺼냈다.';
      case 'chalkCode':
        if(!chalkVisible(s,p))return '';
        m.chalkNotes=s.music.pattern.slice(0,2);
        return '칠판에서 첫째와 둘째 음을 읽어 수첩에 옮겼다.';
      case 'mirrorCode':
        if(!mirrorVisible(s,p))return '';
        m.mirrorNote=s.music.pattern[2];return '습기 사이로 나타난 셋째 음을 수첩에 옮겼다.';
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
