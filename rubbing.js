// Pencil impressions travel only between two entries the reader has selected.
// This module cannot access player state, hidden answers or the puzzle clock.
const RUBBING=(()=>{
  'use strict';
  const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const repeats=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const path=d=>'<path d="'+d+'"/>';
  const red=shapes=>'<g class="rubSeal">'+shapes+'</g>';
  const group=(pose,shapes)=>'<g transform="'+pose+'">'+shapes+'</g>';
  const spool=circle(0,0,13)+circle(0,0,9)+repeats(6,i=>group('rotate('+i*60+')',path('M0 -5V-9')));
  const panels={
    'key-log':{
      mark:'22:10',title:'반납 확인',
      line:'내 이름을 지운 자리에 누가 열쇠를 눌러 두었다. 종이 뒷장까지 패였다.',
      ink:group('rotate(-24 84 53)',circle(36,50,22)+circle(36,50,17)+circle(26,50,4)+
        path('M58 46H142L146 50V66H139V60H132V67H125V58H113V54H58 M62 50H137 M62 44H75V56H62Z M26 49Q-3 48 4 21Q12 0 24 42'))+
        red(group('rotate(12 139 64)',circle(139,64,27)+circle(139,64,23)+
        path('M132 49H146V54H132ZM134 54V58L128 63V79H150V63L144 58V54M132 68H146M139 62V74')))
    },
    'register-tape':{
      mark:'1–B',title:'출석 녹음',
      line:'선생님이 내 번호를 건너뛰면 책상을 칠게. 한 번은 못 들을 수도 있잖아.',
      ink:group('rotate(-6 88 53)','<rect x="16" y="11" width="136" height="84" rx="7"/>'+
        '<rect x="25" y="21" width="118" height="52" rx="4"/>'+path('M27 33H141M31 95L39 78H127L136 95M68 46H100V58H68Z')+
        group('translate(48 52)',spool)+group('translate(120 52)',spool)+
        circle(47,88,3)+circle(121,88,3)+circle(23,18,1)+circle(145,18,1))+
        red(group('rotate(13 139 75)',path('M123 68L129 63V87M138 66Q155 58 151 71L143 75Q154 73 153 81Q151 92 137 86')+
        '<ellipse cx="138" cy="76" rx="31" ry="24"/><ellipse cx="141" cy="73" rx="29" ry="23"/>'))
    },
    'handle-pa':{
      mark:'방송부',title:'당직 교대',
      line:'한쪽은 피아노 앞에, 한쪽은 방송실에. 네가 틀려도 내가 먼저 들을게.',
      ink:group('rotate(4 86 54)','<rect x="11" y="28" width="150" height="59" rx="4"/>'+
        repeats(4,i=>group('translate('+(18+35*i)+' 35)',path('M0 0H30V21H0ZM3 12Q15 -1 27 12M8 10L15 18M10 30V40H21V30Z')))+
        path('M86 28V21Q90 6 108 13T152 5M62 87Q44 100 28 92T4 99'))+
        red(path('M12 20L56 14 62 22 69 4 76 22 84 17H106'))
    },
    'linen-thread':{
      mark:'바느질',title:'당번 앞치마',
      line:'너는 꽃잎을 수놓고 나는 실밥을 잘랐다. 다섯 잎을 땄는데 여섯 잎이 됐다.',
      ink:group('rotate(-7 79 54)','<path d="M18 24Q64 6 114 21L122 79Q76 69 27 88ZM25 29Q62 14 109 27L114 73Q73 63 32 80Z" stroke-dasharray="4 2"/>'+
        red(group('translate(69 47)',repeats(6,i=>group('rotate('+i*60+')',path('M0 -4C-24 -28 21 -32 0 -4')))+circle(0,0,4))))+
        path('M99 62Q129 97 145 67T160 43Q162 87 103 93 M126 71L156 14Q161 7 159 17Z')+circle(155,20,1)
    },
    'mirror-tag':{
      mark:'13',title:'명찰 안감',
      line:'저쪽에서 손을 들면 이쪽 손도 들린다. 이름을 쓰면 어느 쪽 글씨가 내 글씨일까.',
      ink:path('M18 93V36C18 2 87 2 87 36V93ZM25 86V36C25 11 80 11 80 36V86ZM41 46L58 26M40 59L66 29M97 41L114 28H165V72H98Z M110 40C85 27 84 62 69 53S62 79 87 49Q102 26 110 40')+
        circle(110,41,3)+red(path('M117 47H126V59H117ZM131 47H140V59H131ZM145 47H154V59H145Z M57 68L39 68 43 64M39 68L44 72'))
    },
    'desk-glass':{
      mark:'1–A',title:'청소 검사',
      line:'거울 안쪽에 손을 대고 기다렸다. 내가 손을 내린 뒤에도 저 애는 계속 두드렸다.',
      ink:path('M13 13H154V78H13ZM18 18H149V73H18ZM37 46L52 26M33 62L62 26M38 86H130L116 96H51ZM86 86V78Q86 71 98 75')+
        red(group('rotate(16 103 47)',path('M95 67Q93 60 83 54Q76 45 90 50L95 52 88 34Q87 27 92 30L100 44 96 25Q98 18 102 24L106 42 107 22Q111 18 113 24L112 43 119 29Q124 29 123 35L118 53Q116 62 110 67ZM101 49L110 52 105 59')))
    }
  };
  // Bridge successive samples so a quick sweep works on slow frames.
  function sheet(key,host,marks=new Set()){
    if(!Object.hasOwn(panels,key))return;
    const panel=panels[key],n=24;
    let last=null,held=null,complete=false;
    host.innerHTML='<button type="button" class="rubPaper" aria-label="눌린 자국을 연필로 문지르기">'+
      '<span class="rubLayer" aria-hidden="true"><svg viewBox="0 0 174 106" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+
      panel.ink+'</svg><span><b>'+panel.mark+'　'+panel.title+'</b>'+panel.line+'</span></span>'+
      '<span class="rubCover" aria-hidden="true">'+repeats(n,()=>'<i></i>')+'</span>'+
      '<span class="rubPrompt">눌린 자국을 문질러 보기</span></button><span class="rubRead" role="status"></span>';
    const paper=host.querySelector('button'),bands=paper.querySelectorAll('i'),caption=paper.querySelector('.rubPrompt');
    const finish=()=>{
      if(complete)return;
      complete=true;
      paper.classList.add('rubbed');
      caption.hidden=true;
      paper.setAttribute('aria-label',panel.title+'　'+panel.line);
      paper.setAttribute('aria-disabled','true');
      host.querySelector('.rubRead').textContent=panel.title+'　'+panel.line;
    };
    const enough=()=>marks.size>=n*.72;
    // The map temporarily replaces the notebook. Restore graphite, never
    // a captured pointer or the previous gesture's last position.
    if(enough())finish();
    else if(marks.size){
      for(const i of marks)bands[i].classList.add('lift');
      caption.textContent='좌우로 문지르기';
    }
    function draw(x){
      if(complete)return;
      const rect=paper.getBoundingClientRect();
      if(!rect.width)return;
      const col=Math.max(0,Math.min(n-1,Math.floor((x-rect.left)*n/rect.width)));
      caption.hidden=true;
      for(let i=Math.max(0,Math.min(col,last??col)-2);i<=Math.min(n-1,Math.max(col,last??col)+2);i++){
        if(!marks.has(i)){marks.add(i);bands[i].classList.add('lift');}
      }
      last=col;
      if(enough())finish();
    }
    paper.onpointerdown=e=>{
      if(complete || held!==null || e.button!==0)return;
      try{paper.setPointerCapture?.(e.pointerId);}catch{return;}
      held=e.pointerId;draw(e.clientX);
    };
    paper.onpointermove=e=>{if(e.pointerId===held)draw(e.clientX);};
    paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{
      if(e.pointerId!==held)return;
      held=null;last=null;
      if(!complete){caption.textContent='좌우로 문지르기';caption.hidden=false;}
    };
    paper.onclick=e=>{
      if(e.detail!==0 || complete)return;
      for(let i=0;i<n;i++)marks.add(i);
      finish();
    };
  }
  return {sheet,has:key=>Object.hasOwn(panels,key)};
})();
