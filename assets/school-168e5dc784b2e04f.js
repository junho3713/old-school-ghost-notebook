// Small two-colour impressions from the dispensary card. No SVG IDs are
// shared between slips, so the same impression can appear on several pages.
function loanStub(row,status,options={}){
  const pin=row.key==='chestPin';
  if(!pin && row.key!=='stubDriver')return '';
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[c]);
  const compact=options.compact;
  const title=escape(row.title),place=escape(row.place),hint=escape(row.hint);
  const state=row.done?'done':['open','peer','mine'].includes(status)?status:'done';
  const action={open:'떼어 가기',mine:'돌려놓기',peer:'동료 담당',done:'회수 완료'}[state];
  const props=state==='open'?' data-slip="'+row.key+'"':state==='mine'?' data-slip="drop"':' disabled';
  const owner=state==='mine'?(options.coop?'내 담당':'내 쪽지'):'';
  const reveal=!compact && state!=='open';
  const detail=compact?'':(reveal?' · '+place:'')+' · '+hint;
  const label=title+detail+(owner?' · '+owner:'')+' · '+action;
  const ink=pin?`
    <path fill="#ac7233" d="M25 24H90L96 26H108L112 29V35L108 38H96L90 40H25Z"/>
    <path fill="#ffdb88" stroke="none" d="M34 25H88L94 27H108L110 29H34Z"/>
    <path fill="#704024" stroke="none" d="M41 34L90 36L100 35L111 33L108 37L96 37L90 39H42Z"/>
    <path d="M92 25Q95 33 92 39M103 26Q106 32 103 38M106 26Q109 32 106 38" fill="none"/>
    <g fill="#d7a44e">${[57,63,69,75,81,87].map(x=>'<path d="M'+x+' 23l3 18-4-1-3-17Z"/>').join('')}</g>
    <path stroke="#ffe4a0" d="M55 25l1 5m5-5 1 5m5-5 1 5m5-5 1 5m5-5 1 5m5-5 1 5" />
    <path fill="#bb8135" d="M26 21H48Q55 32 48 43H26Z"/>
    <path fill="#edc46d" stroke="none" d="M29 22H47L50 28H29Z"/>
    <path d="M29 26H48" stroke="#ffe6ad"/>
    <path d="M29 38H48M34 40H48" stroke="#704222"/>
    <path fill="#224f78" stroke="#263956" d="M39 21H46Q51 32 47 43H42L43 38 41 36 42 32 40 28Z"/>
    <path fill="#94622f" d="M16 14H29Q46 32 29 50H16Z"/>
    <path fill="none" stroke-width="1.2" d="M18 17H31M21 21H33M22 25H35M21 29H36M21 33H36M21 37H36M21 41H34M21 45H32M20 48H30"/>
    <path fill="none" stroke="#ffdc8c" d="M21 19H31M23 23H33M23 27H34M22 31H35"/>
    <ellipse cx="17" cy="32" rx="10.5" ry="18" fill="#c58a38"/>
    <ellipse cx="16.7" cy="31.5" rx="8.4" ry="15.4" fill="#f0c572" stroke="#855624"/>
    <path fill="#392b21" d="M11 16L15 14 23 48 19 50Z"/>
    <path fill="#1b5282" stroke="none" d="M16 14L21 14 24 18 19 18 21 24 18 27Z"/>
    <path stroke="#fff0c7" d="M20 26L24 43M43 24L44 28"/>`:`
    <path fill="#899390" d="M49 27H93L104 25H115V39H104L93 37H49Z"/>
    <path fill="#e3e6d5" stroke="none" d="M49 28H94L104 26H114V29L94 31H49Z"/>
    <path fill="#52524d" stroke="none" d="M56 34H94L114 31V38L94 36H56Z"/>
    <path d="M94 28V36M102 29L114 28M67 33H90" stroke-width="1" />
    <path fill="#28547a" stroke="none" d="M103 26H114V36L111 34 108 36 107 30 103 31Z"/>
    <path fill="#aaa795" d="M45 24H63L66 27V37L63 40H45Z"/>
    <path d="M60 24V40M62 24V40M55 36H65"/>
    <path d="M54 27H59" stroke="#fff1d0"/>
    <path fill="#4b2922" d="M6 24Q3 32 7 41L14 43 15 21Z"/>
    <path fill="#853d29" d="M7 25Q11 14 23 14Q36 13 47 19H52V45L42 46Q14 54 8 40Z"/>
    <path fill="#bc6340" stroke="none" d="M9 24Q18 9 45 20L47 28H11Z"/>
    <path fill="#55291f" stroke="none" d="M10 36Q29 41 46 37V44Q16 55 10 36Z"/>
    <path fill="none" stroke="#421f18" stroke-width="2.4" d="M14 21Q23 16 42 22M12 29Q25 25 42 29M12 35Q25 39 42 35M16 43Q30 46 41 42"/>
    <path fill="none" stroke="#da8460" stroke-width="1" d="M15 23Q23 18 41 24M14 31Q25 27 42 31M14 38Q26 41 42 37M17 45Q30 48 41 44"/>
    <path fill="#41372a" d="M45 17H52Q58 32 52 47H45Q48 32 45 17Z"/>
    <path fill="none" stroke="#d39a4c" stroke-width="2.5" d="M49 18Q53 32 49 46"/>
    <path fill="#1f547e" stroke="#233645" d="M14 23L17 19 24 21 28 18 32 24 29 27 25 26 24 35 21 36 19 26Z"/>
    <path d="M18 22L23 23" stroke="#98b0c5"/>
    <circle cx="36" cy="24" r="2.4" fill="#225885" stroke="none"/>
    <circle cx="31" cy="32" r="1.6" fill="#225885" stroke="none"/>`;
  const impression='<svg class="stubPrint" aria-hidden="true" focusable="false" viewBox="0 0 120 64">'+
    '<g transform="rotate(-13 60 32)" stroke="#392b21" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">'+
    '<ellipse cx="59" cy="46" rx="52" ry="5" stroke="none" fill="#66401c" opacity=".14"/>'+ink+'</g></svg>';
  return '<button type="button" class="loanStub stub-'+state+(compact?' stubSmall':'')+'"'+props+' aria-label="'+label+'">'+
    impression+'<span class="stubHead"><strong>'+title+'</strong>'+(reveal?'<span>'+place+'</span>':'')+'</span>'+
    (compact?'':'<span class="stubHint">'+hint+'</span><span class="stubID" aria-hidden="true">'+
      (owner||'№ 03 – '+(pin?'01':'02'))+'</span>')+
    '<span class="stubStamp">'+action+'</span></button>';
}

;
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
    'card-log':{
      mark:'03',title:'반납란',
      line:'엄지를 한 번 눌렀다. 먹지를 걷어 보니 내 지문 옆에 작은 지문이 하나 더 있다.',
      ink:group('rotate(-12 65 56)',
        path('M13 24H97V89H13ZM18 29H92V84H18ZM18 43H92M18 64H92M40 43V84M24 52L28 56L35 49')+
        group('translate(27 74)',circle(0,0,5)+path('M-4 2L4 -2'))+
        path('M48 51H78M48 56H66M48 71H82M48 76H73'))+
        red(group('rotate(8 87 22)',circle(87,22,16)+circle(87,22,13)+
          path('M80 17Q76 23 80 27Q86 30 85 20Q84 14 80 17 M90 16Q98 16 92 21Q99 25 90 28')))+
        '<g stroke="#325684" stroke-width="1.5" opacity=".92">'+
        ['translate(122 53) rotate(19)','translate(156 70) rotate(-14) scale(.55)'].map(pose=>
          group(pose,repeats(6,i=>group('scale('+(1-i*.139)+')',
            path('M-20 12C-26 -8 -18 -31 1 -31C21 -31 26 -8 19 12M-18 18Q-5 41 17 17')))+
            path('M-2 3Q-4 -5 1 -5Q5 -5 3 4'))).join('')+'</g>'
    },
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
    'chalk-last':{
      mark:'합주부',title:'젖은 분필',
      line:'난 아래층 거울에 손가락으로 썼어. 위층에서 빨간 분필을 쥔 건 누구야?',
      ink:group('rotate(5 87 53)',path('M7 12H166V83H7ZM12 17H161V78H12ZM4 83H169V88H4ZM21 82L24 72H55L58 82M66 81L86 78')+
        repeats(3,i=>group('translate('+(21+47*i)+' 27)',path('M0 0H35V39H0Z')))+
        path('M29 42L45 35 30 51 46 45 36 58M78 50L94 35 78 40 91 56 77 54M26 59L32 56M94 47L97 44')+
        red(path('M112 45Q132 25 154 45Q134 62 112 45ZM117 37L121 39M132 30V35M149 38L153 34M125 53V61M143 51V58M135 54V67Q135 73 132 77C124 90 145 90 137 76Z')+
        circle(133,44,8)+circle(133,44,3)))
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
  // Charcoal sketch of the mirror. Keep the fixed paper and the moving
  // fingertip separate, so seeking only changes a few attributes.
  function glass(){
    const rim=path('M22 9L393 7L396 134L23 136ZM28 14L388 12L390 128L28 131ZM17 136L400 134L393 141L23 142Z')+
      path('M29 38L51 14M32 50L67 14M34 56L53 37M32 107L57 83M365 127L389 100M358 123L369 110M227 12L229 129M232 12L234 129');
    const glassShade=group('translate(28 15)',repeats(36,i=>{
      const x=10*i,y=2+i*17%9;
      return '<path d="M'+x+' 0l-2 '+y+'m2 '+(111-y)+'l2 -'+(i*41%9+1)+'"/>';
    }));
    const split=path('M385 38L362 35L343 48L334 44L315 57M343 48L352 56L349 72M362 35L369 28L366 12M362 35L358 20M228 104L207 102L197 117L177 112L167 130');
    const basin=path('M75 154Q76 145 89 145L101 144V139M90 147H57L59 141M298 143V150L310 151M293 150Q281 145 277 154M54 154H148M256 155H349');
    const fingerprint=path('M-10 61C-12 48 -20 44 -22 33C-20 29 -17 30 -14 34L-10 37L-15 19Q-16 13 -10 15L-4 30L-5 6Q-3 1 1 6L4 28L7 10Q10 5 13 11L12 29L18 20Q23 19 22 25L18 40Q17 50 5 59Z');
    const taps=repeats(3,i=>'<g class="graphite tap'+i+'" transform="translate('+(75+44*i)+' '+(43-i*2)+') rotate('+(i*6-8)+')"><text>똑</text>'+path('M-1 5Q9 7 21 3M22 -18L26 -22M25 -11L31 -12')+'</g>');
    const finger='<g class="glassFinger"><path fill="#817862" fill-opacity=".42" d="M57 130L81 96Q89 84 97 82L111 68Q119 62 123 68Q125 72 116 82L114 86C126 87 125 94 128 95C137 95 136 102 138 103Q148 103 146 113L132 129Z"/>'+
      path('M106 99L115 86M114 108L126 94M125 116L136 103M112 72Q115 70 120 74M65 128L85 104M69 129L90 106M77 128L92 110M133 129L143 112')+'</g>';
    const palm=(i,x,y,scale)=>'<g transform="translate('+x+' '+y+') scale('+scale+' 1)" class="glassPalm print'+i+'">'+
      group('rotate(-17)',fingerprint+path('M-10 39Q-6 46 6 48M12 34Q4 39 5 47M-4 56V70M1 64V76M-4 75V77M18 49L18 57'))+'</g>';
    return '<summary>거울에 남은 손자국</summary><div class="glassPaper">'+
      '<svg viewBox="0 0 416 160" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+
      '<g transform="rotate(-.6 207 81)"><path fill="#c7c7ae" stroke="none" d="M27 14H388V129H27Z"/>'+
      '<g opacity=".47" stroke-width=".9">'+glassShade+split+'</g>'+finger+rim+basin+taps+
      '<g class="inkImpact">'+path('M104 60L98 52M117 56L117 47M131 59L138 52M135 70L145 69M129 79L135 84')+'</g>'+
      palm(0,268,29,1)+palm(1,343,41,-1)+'</g></svg>'+
      '<p id="glassCaption" role="status"></p><div class="glassControls">'+
      '<button type="button" data-do="playGlass" id="playGlass">다시 보기</button>'+
      '<input type="range" min="0" max="5000" step="50" value="0" id="glassSeek" aria-label="손자국 기록 되짚기"></div></div>';
  }
  return {sheet,glass,has:key=>Object.hasOwn(panels,key)};
})();

;
/* Both restroom entrance leaves run on the corridor side of the same track. */
function makeWashEntry(door) {
  const width=door.width*.52, left=door.x-door.width/2, duration=350, handleX=width/2-.044;
  const panels=[0,1].map(i=>({
    closedX:left+width/2+i*(door.width-width),
    openX:left-width/2+(i===0?.020:.105),
    z:door.z+.119+i*.066
  }));
  function openness(state,now){
    const open=state?.entryOpen!==false;
    if(!Number.isFinite(now)||!Number.isFinite(state?.entryChangedAt))return open?1:0;
    const t=Math.max(0,Math.min(1,(now-state.entryChangedAt)/duration));
    const ease=t*t*(3-2*t);
    return open?ease:1-ease;
  }
  const panelX=(i,opening)=>panels[i].closedX+(panels[i].openX-panels[i].closedX)*opening;
  const moving=(state,now)=>Number.isFinite(state?.entryChangedAt) && now<state.entryChangedAt+duration;
  function intersects(x,z,r,x1,z1,x2,z2){
    const dx=x-Math.max(x1,Math.min(x2,x)), dz=z-Math.max(z1,Math.min(z2,z));
    return dx*dx+dz*dz<=r*r;
  }
  function onTrack(x,z,r){
    return intersects(x,z,r,panels[0].openX-width/2,panels[0].z-.04,panels[1].closedX+width/2,panels[1].z+.04);
  }
  function blocksMove(floor,x,z,r,state,now){
    if(floor!==1 || Math.abs(z-door.z)>.24+r || x<left-width-r || x>left+door.width+r)return false;
    if(moving(state,now))return onTrack(x,z,r);
    const opening=state?.entryOpen===false?0:1;
    return panels.some((p,i)=>{
      const cx=panelX(i,opening);
      return intersects(x,z,r,cx-width/2,p.z-.03,cx+width/2,p.z+.03);
    });
  }
  function blocksSight(p,end,state,key,cutsSight,now){
    if(p.floor!==1 || key==='washEntry')return false;
    const opening=openness(state,now);
    return panels.some((panel,i)=>{
      const cx=panelX(i,opening);
      return cutsSight(p,end,cx-width/2,panel.z-.03,cx+width/2,panel.z+.03);
    });
  }
  function target(p,state){
    const panel=panels[1],x=panelX(1,state?.entryOpen===false?0:1)+handleX;
    return {floor:1,targetX:x,targetZ:panel.z+(p.z>panel.z?.065:-.065),targetY:1.04};
  }
  function toggle(state,players,now){
    if(moving(state,now))return '';
    if(Object.values(players).some(p=>p.floor===1 && onTrack(p.x,p.z,.24)))return '문이 지나갈 자리를 비워 주세요.';
    state.entryOpen=state.entryOpen===false;
    state.entryChangedAt=now;
    return '화장실 출입문을 '+(state.entryOpen?'열었다.':'닫았다.');
  }
  return {panels,width,handleX,openness,panelX,blocksMove,blocksSight,target,toggle};
}
if(typeof module!=='undefined'&&module.exports)module.exports=makeWashEntry;

;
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

;
/* Full-length performance of WoO 59. The sample count includes the final decay
   and matches the gapless length in elise.mp3's iTunSMPB tag. */
const ELISE_SCORE = (() => {
  const recordingSeconds = 6968526 / 44100;
  const rates = [1, 1.05, 1.10, 1.15];
  const roundDurationsMs = rates.map(rate => Math.ceil(recordingSeconds * 1000 / rate));
  return Object.freeze({recordingSeconds, rates:Object.freeze(rates), roundDurationsMs:Object.freeze(roundDurationsMs)});
})();
if (typeof globalThis !== 'undefined') globalThis.ELISE_SCORE = ELISE_SCORE;
if (typeof module !== 'undefined' && module.exports) module.exports = ELISE_SCORE;

;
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

;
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

;
// Chalk centre lines, in writing order. Each new line lifts the chalk.
function chalkPaths(letter) {
  switch (letter) {
    case '도': return [
      [[.18,.14],[.44,.13],[.78,.10]],
      [[.19,.14],[.17,.38],[.18,.46],[.43,.46],[.79,.43]],
      [[.50,.58],[.51,.70],[.50,.85]],
      [[.06,.86],[.30,.87],[.70,.84],[.95,.81]]
    ];
    case '레': return [
      [[.07,.22],[.39,.19],[.36,.46]],
      [[.07,.49],[.38,.46]],
      [[.09,.49],[.07,.75],[.15,.76],[.43,.71]],
      [[.48,.44],[.65,.42]],
      [[.65,.11],[.64,.41],[.65,.85]],
      [[.89,.06],[.88,.42],[.89,.77],[.88,.94]]
    ];
    case '미': return [
      [[.12,.24],[.13,.44],[.12,.77]],
      [[.11,.24],[.35,.22],[.55,.19],[.54,.47],[.52,.74]],
      [[.12,.75],[.28,.76],[.54,.72]],
      [[.84,.07],[.82,.34],[.83,.77],[.82,.94]]
    ];
    case '파': return [
      [[.06,.24],[.26,.23],[.58,.20]],
      [[.17,.25],[.20,.49],[.22,.72]],
      [[.48,.22],[.46,.48],[.42,.72]],
      [[.04,.74],[.29,.73],[.59,.69]],
      [[.73,.06],[.72,.40],[.73,.75],[.72,.94]],
      [[.73,.46],[.83,.45],[.96,.42]]
    ];
    case '솔': return [
      [[.49,.05],[.46,.12],[.38,.19],[.28,.25],[.16,.30]],
      [[.46,.13],[.60,.21],[.72,.26],[.81,.28]],
      [[.50,.29],[.49,.47]],
      [[.05,.48],[.28,.49],[.64,.47],[.94,.44]],
      [[.20,.62],[.49,.61],[.78,.59],[.76,.75]],
      [[.21,.78],[.49,.76],[.78,.74]],
      [[.22,.78],[.21,.94],[.48,.93],[.82,.90]]
    ];
    case '라': return [
      [[.09,.21],[.29,.20],[.50,.17],[.47,.45]],
      [[.10,.48],[.49,.45]],
      [[.12,.48],[.10,.73],[.11,.77],[.28,.76],[.56,.71]],
      [[.73,.06],[.71,.40],[.72,.73],[.71,.94]],
      [[.72,.46],[.83,.45],[.95,.42]]
    ];
    case '시': return [
      [[.41,.18],[.38,.32],[.33,.46],[.26,.58],[.16,.70],[.07,.78]],
      [[.33,.44],[.43,.53],[.53,.64],[.61,.73]],
      [[.84,.06],[.82,.39],[.83,.71],[.82,.94]]
    ];
    case 'mirror': return [
      // Mirror and glints.
      [[.17,.36],[.17,.10],[.20,.06],[.78,.04],[.83,.06],[.84,.38],[.81,.41],[.56,.42]],
      [[.39,.14],[.26,.28]],
      [[.51,.15],[.34,.32]],
      // Bent tap, valve and short falling streaks.
      [[.25,.72],[.24,.51],[.27,.44],[.34,.41],[.42,.42],[.48,.47],[.49,.54]],
      [[.34,.71],[.34,.53],[.36,.50],[.40,.50],[.41,.55],[.50,.54]],
      [[.12,.55],[.23,.54]],
      [[.13,.48],[.12,.61]],
      [[.46,.63],[.45,.68]],
      [[.48,.76],[.47,.79]],
      // Basin rim, bowl and reflection.
      [[.19,.70],[.09,.73],[.05,.77],[.08,.82],[.28,.85],[.62,.85],[.85,.82],[.94,.79],[.95,.75],[.88,.71],[.74,.69],[.59,.68]],
      [[.05,.77],[.13,.88],[.26,.94],[.48,.95],[.73,.93],[.86,.87],[.94,.78]],
      [[.61,.75],[.76,.76]]
    ];
    default: return [];
  }
}

;
/* The three measures on the window end of the music board. All times are
   relative to the shared game clock, including a wipe in another room. */
function boardClock(m,now){
  // Old saves and practice sessions already have a completed transcription.
  const age=m.chalkAt==null?(m.chalkNotes.length?Infinity:-Infinity):now-m.chalkAt;
  const after=!!m.mirrorNote && m.chalkAt!=null && m.mirrorAt>m.chalkAt;
  const change=after?Math.min(age-5090,now-m.mirrorAt):-Infinity;
  const erase=after && change>=0 && change<1220;
  // Keep the space empty between the upward wipe and the returning chalk.
  const red=!!m.mirrorNote && (!after || change>=1220);
  const rewrite=after && change>=1220;
  const contact=change>=400 && change<835?'felt':
    (age>=530&&age<1530)||(age>=1780&&age<2780)||(age>=3110&&age<4540)||
    (change>=1660&&change<2630)?'chalk':'';
  return {age,change,erase,red,rewrite,contact};
}

// Map a glyph to a timed trail. The gaps separating strokes move the chalk
// with its tip lifted. A trail can be drawn with a prefix of one index buffer.
function chalkTrail(symbol){
  const strokes=chalkPaths(symbol),size=symbol==='mirror'?.143:.133;
  const pts=[],pieces=[];
  let prev,weight=0;
  for(const stroke of strokes){
    for(let i=0;i<stroke.length;i++){
      const [u,v]=stroke[i],x=(u-.5)*size,y=(.5-v)*size;
      if(prev){
        const dx=x-prev.x,dy=y-prev.y,len=Math.hypot(dx,dy);
        const n=i===0?1:Math.max(1,Math.ceil(len/.0036));
        for(let j=1;j<=n;j++){
          const p={x:prev.x+dx*j/n,y:prev.y+dy*j/n};
          if(i>0)pieces.push({a:pts[pts.length-1],b:p});
          weight+=i===0?.026+len*.14:len/n;
          pts.push({...p,t:weight,air:i===0,count:pieces.length});
        }
      }else pts.push({x,y,t:0,count:0});
      prev={x,y};
    }
  }
  function sample(k){
    const t=Math.min(1,Math.max(0,k))*weight;
    let lo=0,hi=pts.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(pts[mid].t<t)lo=mid;else hi=mid;
    }
    const a=pts[lo],b=pts[hi],f=(t-a.t)/(b.t-a.t||1);
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,lift:b.air?.036*Math.sin(f*Math.PI):0,
      count:f<.5&&!a.air?a.count:b.count};
  }
  return {sample,pieces};
}

function makeMusicBoard(spot,build,chalkMat){
  const bay=.180,cy=spot.targetY-.007,cx=spot.targetX-.004,cz=spot.targetZ+.008;
  const cache=new Map();
  const stub=build(m=>m.asset('chalkStub'));
  const eraser=build(m=>{m.set(0,0,Math.PI/2);m.asset('feltEraser');});
  const front=[0,0,1];
  function line(m,x,y,u,v,w,color,z=0){
    const dx=u-x,dy=v-y,k=.5*w/(Math.hypot(dx,dy)||1);
    const hx=dy*k,hy=-dx*k;
    m.face([[x-hx,y-hy,z],[u-hx,v-hy,z],[u+hx,v+hy,z],[x+hx,y+hy,z]],front,color,chalkMat,.007);
  }
  const guide=build(m=>{
    // A faded exercise ruled on the board, with one, two and three strokes.
    for(let i=0;i<3;i++){
      const x=(i-1)*bay;
      line(m,x-.075,-.096,x+.076,-.091,.0038,'#91a595');
      line(m,x-.071,-.101,x+.054,-.098,.0018,'#657c70');
      for(let j=0;j<=i;j++){
        const u=x+.015*(j-i*.5);
        line(m,u-.001,.109,u+.002,.086,.0045,'#d4c997');
      }
      if(i<2)line(m,x+.092,.081,x+.089,-.070,.0028,'#7e9380');
    }
  });
  function glyph(symbol,red=false){
    const key=red?'red'+symbol:symbol;
    if(cache.has(key))return cache.get(key);
    const {pieces,sample}=chalkTrail(symbol),icon=symbol==='mirror';
    const colors=red?['#e07158','#bf4f3b','#d36147']:icon?['#b6dbd8','#a2c2bf','#c3deda']:
      ['#efe7c9','#d7d6bc','#e0e0c9'];
    const mesh=build(m=>{
      for(const [i,{a,b}] of pieces.entries()){
        const dx=b.x-a.x,dy=b.y-a.y,rand=.5+.5*Math.sin(i*73.491+17);
        const width=(icon?.0054:.0086)*(.83+.19*rand);
        line(m,a.x-dx*.26,a.y-dy*.26,b.x+dx*.26,b.y+dy*.26,width,colors[i%3]);
        // Broken chalk grain beside the centre of the stroke.
        const offset=(Math.sin(i*35.78)<0?-1:1)*width*(.36+.27*rand)/.0036;
        line(m,a.x+dy*offset,a.y-dx*offset,b.x+dy*offset,b.y-dx*offset,
          .00041+.001*rand,colors[(i+1)%3]);
      }
    });
    const item={sample,mesh,indices:mesh.count/pieces.length};
    if(red){
      // The last note runs like the writing on the wet glass. Start each
      // streak at the lowest actual chalk mark on that half of the glyph.
      const low=[-1,1].map(side=>pieces.map(p=>p.b).filter(p=>p.x*side>.004)
        .reduce((a,b)=>!a||a.y>b.y?b:a,null)).filter(Boolean);
      let total=0;
      item.runs=build(m=>{
        for(let i=0;i<57;i++)for(const [j,p] of low.entries()){
          if(j===0 && i>=31)continue;
          const x=p.x+.0016*Math.sin(i*.19),y=p.y-.0024*i;
          line(m,x,y,x+.00025,y-.0031,.0032-.000024*i,'#a24033');
          total+=6;
        }
      });
      item.runCount=total;
    }
    cache.set(key,item);
    return item;
  }
  // The board is in the pianist's field of view. Upload once at scene setup,
  // never while a key is travelling or a partner is washing the glass.
  for(const note of ['도','레','미','파','솔','라','시']){
    glyph(note);glyph(note,true);
  }
  glyph('mirror');
  const unit=f=>Math.max(0,Math.min(1,f));
  const ease=f=>{const t=unit(f);return t*t*(3-2*t);};
  const rest={x:cx+.043,y:1.146,z:cz+.292,yaw:-Math.PI/2,roll:0};
  function move(a,b,t,arc){
    const f=ease(t),bow=4*f*(1-f),mix=k=>a[k]+(b[k]-a[k])*f;
    return {x:mix('x')+arc*bow,y:mix('y')+.035*bow,z:mix('z'),yaw:mix('yaw'),roll:mix('roll')};
  }
  function write(bind,letters,frame,rise){
    const {age,change,red,rewrite}=frame;
    const third=red?letters[2]:'mirror';
    const phase=rewrite?change:age;
    let tip=rest,last=rest,end=rewrite?1220:0;
    for(let i=0;i<3;i++){
      const symbol=i===2?third:letters[i];
      if(!symbol)continue;
      const start=[530,1780,3110][i],duration=i===2?1430:1000;
      const a=rewrite&&i===2?1660:start,b=rewrite&&i===2?2630:a+duration;
      const t=rewrite&&i<2?Infinity:phase;
      const g=glyph(symbol,i===2&&red),p=g.sample((t-a)/(b-a));
      const z=cz+(1-i)*bay;
      let count=p.count;
      if(i===2 && symbol==='mirror' && change>=400){
        // The basin is the last stroke, so the upward wipe erases it first.
        count=Math.round(count*(1-ease((change-400)/435)));
      }
      if(count){
        g.mesh.count=count*g.indices;
        bind(g.mesh,cx,rise+cy,z,Math.PI/2);
        if(g.runs && t>b){
          g.runs.count=6*Math.floor(ease((t-b)/2080)*g.runCount/6);
          if(g.runs.count)bind(g.runs,cx+.0007,rise+cy,z,Math.PI/2);
        }
      }
      if(rewrite && i<2)continue;
      const target={x:cx+.002+p.lift,y:cy+p.y,z:z-p.x,
        yaw:.64+.09*Math.sin(p.x*32),roll:-.48+.14*Math.cos(p.y*25)};
      if(t>=end && t<a)tip=move(last,target,(t-end)/(a-end),(i===0||rewrite)?.122:.064);
      if(t>=a && t<=b)tip=target;
      last=target;end=b;
    }
    if(phase>end && phase<end+400)tip=move(last,rest,(phase-end)/400,.12);
    bind(stub,tip.x,rise+tip.y,tip.z,tip.yaw,tip.roll);
  }
  function wipe(bind,frame,rise){
    const t=frame.change,home={x:cx+.041,y:1.135,z:cz-.200,yaw:0,roll:0};
    let pose=home;
    if(frame.erase){
      const f=ease((t-400)/435);
      const rub={x:cx+.003,y:cy-.108+.216*f,z:cz-bay+.008*Math.sin(f*11),yaw:0,roll:-Math.PI/2};
      pose=t<400?move(home,rub,t/400,.079):t>835?move(rub,home,(t-835)/385,.095):rub;
    }
    bind(eraser,pose.x,rise+pose.y,pose.z,pose.yaw,pose.roll);
  }
  return (game,camera,now,bind,rise)=>{
    const m=game?.mystery;
    if(!m||game.day!==2){
      bind(stub,rest.x,rise+rest.y,rest.z,rest.yaw);
      wipe(bind,{},rise);
      return;
    }
    bind(guide,cx-.001,rise+cy,cz,Math.PI/2);
    let letters=m.chalkNotes;
    if(!letters.length && MYSTERY.chalkVisible(game,camera))letters=m.visibleChalk??game.music.pattern;
    const frame=boardClock(m,now);
    if(letters.length>=2 && frame.age>=0){
      write(bind,[letters[0],letters[1],m.mirrorNote],frame,rise);
      wipe(bind,frame,rise);
    }else{
      bind(stub,rest.x,rise+rest.y,rest.z,rest.yaw);
      wipe(bind,{},rise);
    }
  };
}

;
// Paper under the shader's wet sole impression. The local scale is 2 px/mm,
// so the missing tread at -102 mm falls at 368 + 204 = 572.
function drawTraceSheet(c){
  const paper='#eadfbf',red='#a12b1c',lead='#383734';
  let seed=444;
  function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function pen(color,width,x,y,...segments){
    c.beginPath();c.moveTo(x,y);
    for(const s of segments){
      if(s.length===2)c.lineTo(...s);
      else c.quadraticCurveTo(...s);
    }
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function label(s,x,y,size,w,color,font){
    c.fillStyle=color;c.font='bold '+size+'px '+font;
    c.fillText(s,x,y,w);
    c.strokeStyle=color;c.lineWidth=.5;c.strokeText(s,x,y,w);
  }
  c.save();c.beginPath();c.rect(0,0,496,708);c.clip();
  c.textAlign='center';c.textBaseline='middle';c.lineJoin=c.lineCap='round';
  box(0,0,496,708,paper);
  // Soft edge discolouration, squeezed fibres and small colonies of foxing.
  for(let i=0;i<32;i++){
    c.strokeStyle=i<4?'#79492726':i<11?'#76451f10':'#84481904';
    c.lineWidth=3;c.strokeRect(i,i,496-i*2,708-i*2);
  }
  for(let i=0;i<52;i++){
    const x=i%2?rnd()*496:(i%4?496:0)+(rnd()-.5)*36;
    const y=i%2?(i%4===1?708:0)+(rnd()-.5)*32:rnd()*708;
    dot(x,y,5+rnd()*26,'#9e561116');
    for(let j=0;j<8;j++){
      const a=rnd()*Math.PI*2,d=rnd()*29;
      dot(x+Math.cos(a)*d,y+Math.sin(a)*d,.4+rnd()**3*4,'#85431229');
    }
  }
  for(let i=0;i<3500;i++){
    box(rnd()*496,rnd()*708,.6+rnd()*3.3,.4+rnd(),i%2?'#5b40241b':'#ffffe657');
  }
  // Centimetre graph with a heavier rule every five squares.
  for(let i=-17;i<=17;i++){
    const x=248+20*i,y=368+20*i;
    const major=i%5===0,weight=major?1.55:1,color=major?'#36576473':'#42677a42';
    if(x>=28&&x<=468)pen(color,weight,x,28,[x,688]);
    if(y<=688)pen(color,weight,28,y,[468,y]);
  }
  c.lineWidth=1.5;c.strokeStyle='#465d608a';c.strokeRect(28,28,440,660);
  for(let i=0;i<=30;i++){
    const x=28+(i%5?4:9),y=108+i*10;
    pen('#3b555989',i%5?1:2,28,y,[x,y]);
  }

  // An irregular tide line where the water spread through the blotter.
  function stain(x,y,w,h,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    const phase=rnd()*6;
    for(const k of [1,.94]){
      c.beginPath();
      for(let j=0;j<90;j++){
        const a=j*Math.PI/45,r=k+.045*Math.cos(6*a+phase)+.09*Math.sin(3*a)+rnd()*.025;
        const u=w*r*Math.cos(a),v=h*r*Math.sin(a);
        if(j)c.lineTo(u,v);else c.moveTo(u,v);
      }
      c.closePath();c.fillStyle='#364e5010';c.fill();
      c.strokeStyle='#53605620';c.lineWidth=1.3;c.stroke();
    }
    c.restore();
  }
  stain(248,245,141,161,.28);stain(231,421,95,145,-.13);
  stain(255,545,119,106,.14);
  for(const [x,y,r] of [[119,192,12],[391,271,15],[372,328,7],[127,393,21],[359,482,12],[150,629,10]]){
    stain(x,y,r,r*1.19,r);
    for(let i=0;i<9;i++)dot(x+r*(rnd()-.5)*5,y+r*(rnd()-.5)*4,1+rnd()**3*4,'#41544d3c');
  }

  // Old time stamp, clear of the metal clip at the top of the sheet.
  c.save();c.translate(87,96);c.rotate(-.091);
  c.strokeStyle=red;c.lineWidth=3.7;c.strokeRect(-61,-31,122,62);
  c.lineWidth=1.3;c.strokeRect(-56,-26,112,52);
  label('4:44',0,3,46,103,red,'Arial, sans-serif');
  for(let i=0;i<340;i++)box(rnd()*126-63,rnd()*68-34,1+rnd()*2.5,.4+rnd()*2,paper+'a8');
  c.restore();

  // Red pencil: leave the gap itself exposed, including the centre of the
  // stroke, so the player's imprint can still be matched against a shoe.
  const korean='"Batang", "바탕", "AppleMyungjo", serif';
  c.save();c.translate(70,512);c.rotate(-.104);
  label('한 줄이',-3,-15,28,83,red,korean);
  label('없다',2,18,31,77,red,korean);
  pen(red,2.4,-27,36,[1,32,35,35]);
  c.restore();
  pen(red,4,75,559,[98,587,153,572],[135,564]);
  pen(red,3.5,154,572,[139,585]);
  for(const [x,y,w,h,a,start,end,size,color] of [
    [248,572,89,16.5,-.026,.2,6.76,3.6,red],
    [246,573,93,18.5,.022,2.55,5.78,2,'#9e2719aa']
  ]){
    c.strokeStyle=color;c.lineWidth=size;
    c.beginPath();c.ellipse(x,y,w,h,a,start,end);c.stroke();
  }

  // A graphite sketch of an indoor canvas slipper with its elastic strap.
  c.save();c.translate(397,626);c.rotate(-.093);
  pen(lead,3,-56,9,[-59,-3,-41,-8],[-24,-12,-10,-26],[-5,-31,2,-26],
    [20,-12,39,-25],[51,-31,52,-18],[54,13],[33,16,-35,15],[-52,15,-56,9]);
  pen(lead,2.4,-55,3,[-38,11,53,4]);
  pen(lead,2,-38,-8,[-26,-9,-25,6]);
  pen(lead,2,-17,-20,[-6,-13,-6,6]);
  pen(lead,3,-7,-27,[4,-17,5,4]);
  pen(lead,2,3,-22,[19,-4,43,-21],[39,-8,42,4]);
  for(let i=0;i<5;i++)pen('#494338bb',1.5,-13+i*1.9,-20+i*4,[-7+i*2,-24+i*4]);
  for(let i=0;i<19;i++)pen('#433c32a0',1.2,-44+i*5,13,[-42+i*5,9]);
  pen('#423e33a6',1.6,-55,18,[9,17,57,15]);
  label('분실물',2,38,28,99,lead,korean);
  c.restore();
  c.restore();
}

;
// The two prints share the same worn paper, trim and ink palette. Keep
// the outer two pixels expendable for the foyer atlas's sampling inset.
function keyFobPrint(c,w,h,draw){
  const ink='#262822',red='#952519',paper='#e8d9b4';
  let seed=444;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function box(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b);}
  function dot(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function line(x,y,u,v,size,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=size;c.stroke();
  }
  function text(value,x,y,size,width,color){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    c.font='bold '+size+'px Arial, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    c.fillText(value,x,y,width);
  }
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  c.lineJoin=c.lineCap='round';
  box(0,0,w,h,paper);
  for(let i=0;i<10;i++){
    c.lineWidth=2;c.strokeStyle=i<5?'#6e421e4d':'#6438170f';
    c.strokeRect(i,i,w-2*i,h-2*i);
  }
  for(let i=0;i<29;i++){
    const x=rnd()*w,y=i%2?rnd()*6:h-rnd()*6;
    dot(x,y,1+rnd()*11,'#82411a13');
    dot(x+rnd()*5,y-3,rnd()*2,'#693f2423');
  }
  c.strokeStyle='#665033';c.lineWidth=1.7;c.strokeRect(6,6,w-12,h-12);
  c.strokeStyle='#795a397b';c.lineWidth=.7;c.strokeRect(8.5,8.5,w-17,h-17);
  draw({box,dot,line,text,ink,red,paper});
  // Fibres, small losses in the stamp and edge scuffs.
  for(let i=0;i<430;i++){
    box(rnd()*w,rnd()*h,.4+rnd()*2,.3+rnd(),i%3?'#59351921':'#fff0c965');
  }
  for(let i=0;i<28;i++){
    const x=i%2?rnd()*6:w-rnd()*6,y=rnd()*h;
    line(x,y,x+3,y-4,.5+rnd(),'#f8efcf70');
  }
  c.restore();
}

function drawKeyFace(c){
  keyFobPrint(c,184,112,({box,line,text,ink,red,paper})=>{
    // Match the stepped bottle and cross on the dispensary's caseTag.
    c.save();c.translate(40,45);
    box(-13,-31,26,14,ink);box(-21,-18,42,46,ink);
    box(-17,-14,34,38,paper);
    box(-11,2,22,6,red);box(-3,-6,6,22,red);
    for(let x=-9;x<=9;x+=3)box(x,-29,1,6,'#dfcfaa77');
    box(-13,-21,26,1,'#e3cca5b0');
    line(-15,-12,15,-12,.8,'#8e6e47');line(-15,22,15,22,.8,'#8e6e47');
    c.restore();
    line(72,16,72,72,1.6,'#67583e');
    text('03',121,48,78,88,ink);
    line(16,79,168,79,1.3,'#67583e');
    text('숙직 일지 참조',92,92,18,139,red);
    for(const x of [21,163])box(x-3,90,6,2,red);
  });
}

function drawKeyWarning(c){
  keyFobPrint(c,200,120,({dot,line,text,ink,red,paper})=>{
    // A crooked bell impression with a suspended clapper and sound arcs.
    c.save();c.translate(36,35);c.rotate(-.17);
    dot(0,-16,4,red);dot(0,15,4.5,ink);
    c.beginPath();c.moveTo(-16,13);
    c.bezierCurveTo(-9,6,-16,-15,0,-15);
    c.bezierCurveTo(16,-15,9,6,16,13);
    c.closePath();c.fillStyle=red;c.fill();
    line(-16,13,16,13,3,red);line(-12,9,12,9,1.4,paper);
    c.beginPath();c.moveTo(-8,3);c.quadraticCurveTo(-8,-8,-4,-9);
    c.strokeStyle='#ffdfad';c.lineWidth=1.6;c.stroke();
    c.strokeStyle=red;c.lineWidth=2;
    for(const angle of [0,Math.PI])for(const r of [17,21]){
      c.beginPath();c.arc(0,-4,r,angle-.46,angle+.46);c.stroke();
    }
    c.restore();
    text('4:44',100,38,41,80,red);

    // The inked soles have split heels, gaps in the tread and wet specks.
    c.save();c.translate(164,35);
    for(const side of [-1,1]){
      c.save();c.translate(side*7,-side*4);c.rotate(side*.23);
      c.fillStyle=ink;c.beginPath();c.moveTo(-4,3);
      c.bezierCurveTo(-8,-16,8,-16,4,3);c.closePath();c.fill();
      c.beginPath();c.moveTo(-3.8,5);c.lineTo(3.8,5);
      c.bezierCurveTo(5,13,-5,13,-3.8,5);c.fill();
      for(const y of [-6,-3,0])line(-4,y,4,y+1,.9,paper);
      dot(-5,9,1,ink);dot(4,-10,.8,ink);dot(0,13,1.1,'#393a2b92');
      c.restore();
    }
    c.strokeStyle=red;c.lineWidth=3.1;
    c.beginPath();c.arc(0,0,20,0,Math.PI*2);c.stroke();
    line(-14,-14,14,14,6,paper);line(-14,-14,14,14,3.8,red);
    c.restore();
    line(15,61,185,61,1.3,'#665033');
    text('종이 멎을 때까지',100,75,19,167,ink);
    text('복도에선 멈춰',100,99,22,168,red);
  });
}

;
// Printed in local atlas coordinates. The two clean patches in row 13
// accept the changing surname and attendance tiles without a visible seam.
function drawRegisterPage(c){
  const stock='#eddfbb',ink='#252926',rule='#555543',red='#9c271a';
  const serif='"Batang", "바탕", "AppleMyungjo", serif';
  const sans='"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  let seed=1998;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function frame(x,y,w,h,color,line){
    c.strokeStyle=color;c.lineWidth=line;c.strokeRect(x,y,w,h);
  }
  function stroke(color,width,...points){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function disc(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function type(s,x,y,size,w,color=ink,font=serif){
    c.font='bold '+size+'px '+font;c.fillStyle=color;c.fillText(s,x,y,w);
  }
  c.save();
  c.beginPath();c.rect(0,0,432,288);c.clip();
  c.lineCap=c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  rect(0,0,432,288,stock);
  // Worn edges, thread motes and a water ring at the loose corner.
  for(let i=0;i<16;i++)frame(i,i,432-i*2,288-i*2,i<4?'#643b2136':'#824c1b0b',3);
  for(let i=0;i<38;i++){
    disc(rnd()*432,rnd()<.5?rnd()*15:288-rnd()*16,1+rnd()*17,'#8a521411');
  }
  for(let i=0;i<1800;i++){
    rect(rnd()*432,rnd()*288,.4+rnd()*2.2,.3+rnd(),i%3?'#6e482319':'#fff8db67');
  }
  for(let i=0;i<9;i++){
    c.beginPath();c.arc(415+rnd()*2,267+rnd()*2,35+rnd()*5,2+rnd(),5.4);
    c.lineWidth=.6+rnd();c.strokeStyle='#8a45131b';c.stroke();
  }
  for(let i=0;i<41;i++){
    disc(400+rnd()*30,238+rnd()*46,.4+rnd()*1.6,'#894b2737');
  }

  // Typeset register. The notes column spans all three ruled rows.
  frame(20,14,73,35,ink,2);
  type('1-B',56,33,29,65,ink,'Georgia, serif');
  type('출 석 부',195,33,34,160);
  c.strokeStyle=ink;c.lineWidth=.75;c.strokeText('출 석 부',195,33,160);
  type('1998학년도',352,35,20,118);
  rect(18,60,396,26,'#5c68452a');
  frame(17,59,398,164,rule,2.2);
  frame(14,56,404,170,rule,.8);
  for(const x of [81,220,288])stroke(rule,1.45,x,59,x,223);
  stroke(rule,1.6,17,86,415,86);
  for(const y of [118,184])stroke(rule,1.1,17,y,288,y);
  for(const [s,x] of [['번호',49],['성　명',150],['출결',254],['비　고',351]]){
    type(s,x,74,18,88,ink,sans);
  }
  for(const [n,name,y] of [['12','최지혜',102],['14','정민수',203]]){
    type(n,49,y+1,24,40,rule,'"Times New Roman", serif');
    [...name].forEach((s,i)=>type(s,112+i*39,y+1,22,31,rule));
    c.strokeStyle='#545345';c.lineWidth=2.3;c.beginPath();
    c.ellipse(254,y,12,10,-.43,.1,Math.PI*2+.37);c.stroke();
  }
  type('13',49,152,33,43,ink,'"Times New Roman", serif');
  // Two separate, deep scrapes. No underlying letters to leak the answer.
  for(const x of [153,191]){
    for(let i=0;i<24;i++){
      const dx=x-14+rnd()*27,dy=135+rnd()*4;
      stroke('#78563146',1+rnd()*3,dx+6,dy-3,dx-5,167+rnd()*6);
    }
    for(let i=0;i<19;i++){
      const dx=x-13+rnd()*25,dy=132+rnd()*11;
      stroke(i%3?'#312622ed':'#241c19',1.5+rnd()*2.8,
        dx+4,dy,dx-4,164+rnd()*7,dx+7,139+rnd()*7);
    }
    for(let i=0;i<10;i++){
      const y=142+rnd()*23;
      stroke(i%4?'#231d18cd':'#fff2d289',.75+rnd(),x-15,y,x+16,y-6-rnd()*5);
    }
    for(let i=0;i<42;i++)disc(x-17+rnd()*34,130+rnd()*44,rnd()*1.3,'#43281bb0');
  }
  for(const x of [112,254])rect(x-23,128,46,46,stock);

  // A slightly crooked rubber stamp, including the cassette's two toothed hubs.
  c.save();c.translate(355,153);c.rotate(-.056);
  frame(-48,-59,96,118,red,3);
  frame(-44,-55,88,110,red,1);
  type('1-C',0,-36,33,80,red,'Arial, sans-serif');
  rect(-36,-17,72,43,red);
  rect(-32,-13,64,28,stock);
  rect(-25,-8,50,19,red);
  rect(-9,-2,18,7,stock);
  for(const x of [-19,19]){
    disc(x,1.5,12,red);disc(x,1.5,9.3,stock);disc(x,1.5,4.3,red);
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      disc(x+Math.cos(t)*7,1.5+Math.sin(t)*7,1.2,red);
    }
    disc(x*1.55,21,1.7,stock);
  }
  stroke(stock,2,-20,25,-16,18,16,18,20,25);
  type('방송반',0,41,20,78,red,sans);
  for(let i=0;i<250;i++)rect(rnd()*94-47,rnd()*116-58,.5+rnd()*2,.7+rnd(),'#eddfbb84');
  c.restore();
  // Pencil notation below the printed rule.
  c.save();c.translate(212,252);c.rotate(-.018);
  type('출석 녹음',-131,1,21,100,red,sans);
  stroke(red,1.7,-181,16,-142,14,-84,15);
  stroke(rule,1.6,-66,-11,-66,12);
  type('번호 한 칸에 한 명',54,1,22,209);
  c.restore();
  c.restore();
}

function drawRegisterMark(c,letter){
  c.save();
  c.fillStyle='#eddfbb';c.fillRect(0,0,46,46);
  c.lineCap=c.lineJoin='round';
  if(letter==='X'||letter==='×'){
    c.strokeStyle='#271e1a';c.lineWidth=4.8;
    c.beginPath();c.moveTo(10,9);c.quadraticCurveTo(21,22,36,37);
    c.moveTo(35,8);c.quadraticCurveTo(27,19,10,38);c.stroke();
  }else if(letter==='O'||letter==='○'){
    c.strokeStyle='#a21d11';c.lineWidth=4.3;c.beginPath();
    c.ellipse(23,23,16,15,-.35,-.8,Math.PI*2-.33);c.stroke();
  }else if(letter){
    c.fillStyle='#211d1a';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 37px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    c.fillText(letter,23,26,42);
  }
  c.restore();
}

;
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

;
/* Reverse of the joined talisman. Local coordinates are 336 × 456.
   Press IDs match the brass sun, crescent and plum on the piano lid. */
function drawSealBack(c,order){
  const ink='#33281e',red='#8b2318',rule='#905331',paper='#edd39a';
  const tau=Math.PI*2;
  let seed=19980404;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h);}
  function stroke(t,w){c.strokeStyle=t;c.lineWidth=w;c.stroke();}
  function fill(t){c.fillStyle=t;c.fill();}
  function path(p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  }
  function line(p,t=ink,w=2){path(p);stroke(t,w);}
  function shape(p,t=ink){path(p);c.closePath();fill(t);}
  function circle(x,y,r,t,w=0){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(w)stroke(t,w);else fill(t);
  }
  function label(s,x,y,size,color,width,font='Batang, "AppleMyungjo", serif'){
    c.fillStyle=color;c.font='bold '+size+'px '+font;c.fillText(s,x,y,width);
  }
  function stamp(id,x){
    c.save();c.translate(x,300);
    circle(0,0,34,red,3.3);circle(0,0,30,rule,1);
    if(id===0){
      circle(0,0,12,red);
      for(let j=0;j<8;j++){
        line([0,-17,0,-24],red,4.4);c.rotate(tau/8);
      }
    }else if(id===1){
      // A single concave outline leaves the paper grain inside the crescent.
      c.beginPath();c.moveTo(4,-22);
      c.bezierCurveTo(-26,-25,-29,20,-1,22);
      c.bezierCurveTo(9,23,17,18,21,8);
      c.bezierCurveTo(-1,15,-13,-9,4,-22);fill(red);
    }else{
      for(let j=0;j<5;j++){
        circle(0,-14,10.5,red);c.rotate(tau/5);
      }
      circle(0,0,7,red);circle(0,0,4.2,paper);
    }
    label(WORLD.lid.names[id],0,58,24,ink,65);
    c.restore();
  }

  c.save();c.beginPath();c.rect(0,0,336,456);c.clip();
  c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  rect(0,0,336,456,paper);
  for(let j=0;j<15;j++){
    c.strokeStyle='#7d481416';c.lineWidth=2;c.strokeRect(j,j,336-j*2,456-j*2);
  }
  for(const [x,y] of [[28,15],[316,76],[302,414],[3,240],[86,452]]){
    for(let i=0;i<19;i++)circle(x+rand()*30-15,y+rand()*30-15,rand()*36,'#76371008');
  }
  for(let i=0;i<630;i++){
    const x=336*rand(),y=456*rand();
    line([x,y,x+rand()*11,y+rand()*2-1],i%3?'#6a3b1e1e':'#fff8d34c',.9);
  }
  c.strokeStyle=rule;c.lineWidth=3;c.strokeRect(12,12,312,432);
  c.lineWidth=1.4;c.strokeRect(18,18,300,420);
  for(const x of [18,318])for(const y of [18,438]){
    c.save();c.translate(x,y);c.scale(x===18?1:-1,y===18?1:-1);
    line([0,26,9,26,9,9,26,9,26,0],rule,2);
    shape([10,17,17,10,24,17,17,24],rule);c.restore();
  }
  label('봉인 기록',168,55,38,red,197);
  for(const x of [43,293]){
    circle(x,55,3.3,red);line([x,55,x+(x<168?25:-25),55],rule,1.6);
  }

  // Tapered legs, pedal lyre and the curved side of the grand.
  for(const [x,y,h] of [[79,188,48],[195,197,45],[254,153,48]]){
    shape([x-7,y,x+7,y,x+3,y+h,x-3,y+h]);
    circle(x,y+h,4,ink);line([x-3,y+h-7,x+3,y+h-7],paper,1.5);
  }
  line([126,191,137,216,149,193],ink,4);
  shape([129,209,147,210,146,221,130,220]);line([128,223,146,224],ink,3);
  c.beginPath();c.moveTo(61,151);c.lineTo(179,161);
  c.bezierCurveTo(194,138,249,147,271,130);c.lineTo(271,152);
  c.bezierCurveTo(248,173,223,164,203,197);c.lineTo(193,206);
  c.lineTo(60,194);c.closePath();fill(ink);
  line([198,191,218,170,249,157,264,147],paper,1.7);
  line([65,189,187,200],paper,1.6);
  // Ivory keyboard, viewed obliquely.
  shape([73,164,185,174,172,189,60,179],paper);
  for(let j=1;j<21;j++){
    const x=73+112*j/21,y=164+10*j/21;
    line([x,y,x-13,y+15],ink,1.1);
    if(![0,3].includes(j%7))line([x,y,x-6,y+7],ink,3.7);
  }
  // Raised lid, book-matched veneer and the prop under its lip.
  line([183,171,210,119],ink,5);
  c.beginPath();c.moveTo(62,150);c.lineTo(118,87);c.lineTo(235,91);
  c.bezierCurveTo(280,92,286,127,252,135);
  c.bezierCurveTo(225,142,190,133,174,157);c.closePath();fill('#704430');stroke(ink,5);
  line([70,146,121,92,232,96],'#efd497',2);
  for(let j=0;j<12;j++)line([88+j*7,143+j*.5,129+j*7,100],'#bb8754',1.6);
  shape([164,102,206,104,179,135,137,132],paper);
  circle(172,118,10,red,3);line([163,118,182,118],red,2.5);
  // A brush arrow from the margin hooks back to the paper on the lid.
  c.beginPath();c.moveTo(286,177);c.bezierCurveTo(308,110,271,114,203,119);stroke(red,4);
  shape([192,120,214,108,209,118,216,126],red);
  line([39,253,297,253],rule,1.7);line([51,257,285,257],rule,1);
  for(let j=0;j<3;j++)stamp(order[j],67+j*101);
  for(const x of [106,207]){
    line([x,300,x+20,300],ink,3.6);
    line([x+12,292,x+22,300,x+12,308],ink,3.6);
  }
  label('뚜껑에 남은 세 자국',168,401,22,ink,271,'Malgun Gothic, sans-serif');
  // Two uneven traces of the old tear, staying faint over the inscription.
  const fold=[165,1,158,46,177,91,151,137,181,182,164,228,175,274,154,319,178,365,168,410,171,455];
  line(fold,'#66381129',3.2);line(fold.map((v,i)=>v+(i%2?0:2)),'#fff4bd73',1.3);
  for(let i=0;i<1050;i++)rect(rand()*336,rand()*456,rand()*3+.3,rand()*1.7+.2,'#f5dda352');
  c.restore();
}

// Front of the two fragments, 288 × 308. The outer 2 px are atlas bleed.
function drawSealFace(c){
  const ink='#2e241b',paper='#ecd19a',rule='#8b512d',red='#971f12';
  const serif='Batang, "AppleMyungjo", "Noto Serif CJK KR", serif';
  let seed=19981013;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function box(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h);}
  function frame(x,y,w,h,t,n){c.strokeStyle=t;c.lineWidth=n;c.strokeRect(x,y,w,h);}
  function disc(x,y,r,t,n=0){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(n){c.strokeStyle=t;c.lineWidth=n;c.stroke();}
    else{c.fillStyle=t;c.fill();}
  }
  function pen(t,w,x,y,...points){
    c.beginPath();c.moveTo(x,y);
    for(const p of points){
      if(p.length===2)c.lineTo(...p);
      else c.quadraticCurveTo(...p);
    }
    c.strokeStyle=t;c.lineWidth=w;c.stroke();
  }
  function type(s,x,y,n,width,t=ink,font=serif,weight=.55){
    c.fillStyle=c.strokeStyle=t;c.font='bold '+n+'px '+font;
    c.fillText(s,x,y,width);
    if(weight){c.lineWidth=weight;c.strokeText(s,x,y,width);}
  }
  c.save();c.beginPath();c.rect(0,0,288,308);c.clip();
  c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
  box(0,0,288,308,paper);
  for(let i=0;i<16;i++)frame(i,i,288-2*i,308-2*i,i<6?'#79351526':'#9358210f',3);
  for(const [x,y] of [[23,5],[3,222],[275,87],[255,305],[81,301]]){
    for(let i=0;i<19;i++)disc(x+rnd()*26-13,y+rnd()*24-12,2+rnd()*21,'#7233110c');
  }
  for(let i=0;i<950;i++){
    const x=rnd()*288,y=rnd()*308;
    pen(i%3?'#68301221':'#fff5cd52',.45+rnd()*.7,x,y,[x+1+rnd()*6,y+rnd()*2-1]);
  }
  frame(8,8,272,292,'#67331e',2.7);frame(12,12,264,284,rule,1.2);
  for(const x of [12,276])for(const y of [12,296]){
    const a=x===12?1:-1,b=y===12?1:-1;
    pen(rule,1.8,x,y+b*16,[x+a*7,y+b*16],[x+a*7,y+b*7],[x+a*16,y+b*7],[x+a*16,y]);
  }

  type('마지막',79,29,19,88);
  type('교내 방송',79,52,24,112);
  type('판자로',214,29,19,76);
  type('막은 창',214,52,24,92);
  for(const x of [79,214])for(const s of [-1,1]){
    pen(rule,1.5,x+s*40,30,[x+s*51,30]);disc(x+s*40,30,1.9,rule);
  }
  // Two double rules and split diamonds tie the halves to the same height.
  for(const [y,x,d] of [[70,147,-1],[238,148,1]]){
    pen(rule,2.1,12,y,[276,y]);pen(rule,.95,12,y+d*3.5,[276,y+d*3.5]);
    pen(red,3,x-13,y,[x,y+d*10],[x+13,y]);
    pen(red,1.7,x-7,y,[x,y+d*5],[x+7,y]);
    pen(red,2,x,y,[x,y+d*15]);
  }

  // Desk microphone, slotted grille, swivel yoke and level dial.
  c.save();c.translate(38,145);
  for(const y of [-15,8])disc(0,y,12,ink);
  box(-12,-15,24,23,ink);
  for(let i=0;i<7;i++)box(-8,-18+i*4,16,1.65,paper);
  box(-1.1,-21,2.2,31,ink);
  pen(ink,3,-17,-2,[-17,9],[-15,25,0,25],[17,25,17,9],[17,-2]);
  for(const x of [-17,17])disc(x,0,3.3,ink);
  box(-2.3,25,4.6,11,ink);pen(ink,4,-12,36,[12,36]);
  disc(0,59,10,ink);disc(0,59,7,rule,1.4);
  pen(paper,2.2,0,59,[5,53]);
  for(let i=-4;i<=4;i++){
    const a=i*.49;
    pen(ink,1.6,13*Math.sin(a),59-13*Math.cos(a),[16*Math.sin(a),59-16*Math.cos(a)]);
  }
  c.restore();

  // The opposite fragment carries the boarded-up classroom window.
  box(232,122,36,62,ink);frame(235,125,30,56,paper,1.8);
  box(249,125,2,55,paper);box(235,143,29,2,paper);
  box(228,184,44,5,ink);
  for(const [y,a] of [[133,-.16],[154,.28],[174,-.105]]){
    c.save();c.translate(250,y);c.rotate(a);
    box(-22,-5,44,10,paper);frame(-22,-5,44,10,ink,2);
    pen(rule,1,-11,2,[-3,0],[12,1]);
    for(const x of [-17,17])disc(x,-.5,1.6,ink);
    c.restore();
  }

  // A single off-register impression crosses the tear. Keep the central
  // character heavy enough for the reduced-height sheet in the atlas.
  disc(144,154,76,red,8.5);disc(143,154.8,72,'#65190f85',1.5);
  disc(144,154,68,red,2.5);
  c.save();c.translate(144,154);c.rotate(-.047);
  type('封',0,4,108,106,red,serif,3.4);
  c.restore();
  for(let i=0;i<1200;i++){
    const dx=rnd()*162-81,dy=rnd()*162-81;
    if(dx*dx+dy*dy<6600)box(144+dx,154+dy,.4+rnd()*2,1.6*rnd()+.2,
      i%5?'#ffe7a873':'#66100c73');
  }

  // Teacher's pen crosses a faded square stamp on the duty line.
  type('숙직',40,267,20,42);
  pen(rule,1,62,281,[131,281]);
  c.save();c.translate(110,266);c.rotate(-.08);
  frame(-16,-16,32,32,'#a32a1bd1',2.6);
  type('인',0,1,23,25,'#a32a1baa');c.restore();
  pen('#25231e',2.5,65,274,[81,243,88,254],[94,263,69,262],[85,259],[74,278],
    [98,252],[89,270],[105,259],[99,272],[117,258],[107,273],[129,264]);
  pen(ink,1.5,62,278,[99,276,131,268]);
  type('1998. 10. 13.',215,252,14,103,rule,'Georgia, serif',.2);
  type('2-B',215,277,32,91,ink,'Georgia, serif');

  // The same UV breaks as the physical paper. Tiny fibres and chipped
  // vermilion stay on the cut even as the two pieces move separately.
  for(let j=1;j<sealTear.length;j++){
    const x=2+284*sealTear[j-1],u=2+284*sealTear[j],y=2+304*(j-1)/10,v=2+304*j/10;
    pen('#6b361b69',3.3,x-1.6,y,[u-1.6,v]);pen('#fff0bdc9',2.4,x+.9,y,[u+.9,v]);
    for(let i=0;i<18;i++){
      const k=rnd(),a=x+(u-x)*k,b=y+(v-y)*k;
      pen(i%4?'#ffedb6b2':'#54251091',.5+rnd(),a,b,[a+(rnd()-.5)*11,b+rnd()*3-1]);
    }
  }
  c.restore();
}

;
// White-on-transparent wipe marks for the classroom window. Draw the Hangul
// as strokes as well, so the clue survives font substitution and mipmapping.
function drawPaneHint(c, ragSpot) {
  c.save();
  c.clearRect(0, 0, 256, 196);
  c.strokeStyle = c.fillStyle = '#fff';
  c.lineCap = c.lineJoin = 'round';
  function swipe(width, x, y, ...segments) {
    c.beginPath();
    c.moveTo(x, y);
    for (const p of segments) {
      if (p.length === 2) c.lineTo(...p);
      else c.quadraticCurveTo(...p);
    }
    // A soft wet edge, a thinner wiped centre and a highlight on heavy strokes.
    for (const [size, opacity] of [[width + 3, .12], [width, .74], [width * .55, .75]]) {
      c.lineWidth = size;
      c.globalAlpha = opacity;
      c.stroke();
    }
  }
  function run(x, y, length) {
    c.globalAlpha = .46;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 1.5, y + length * .6, x, y + length);
    c.stroke();
    c.beginPath();
    c.arc(x, y + length, length > 10 ? 1.7 : 1.1, 0, Math.PI * 2);
    c.fill();
  }

  // 흰 천
  swipe(5, 76, 10, [85, 9]);
  swipe(5, 64, 18, [80, 18, 97, 16]);
  swipe(5, 82, 24, [70, 23, 70, 31], [71, 39, 84, 36], [99, 30, 82, 24]);
  swipe(5, 61, 45, [83, 45, 99, 42]);
  swipe(6, 110, 9, [108, 26, 110, 46]);
  swipe(6, 74, 53, [75, 64], [92, 64, 113, 61]);
  swipe(5, 148, 10, [157, 9]);
  swipe(5.5, 136, 20, [150, 19, 169, 17]);
  swipe(6, 154, 20, [149, 34, 134, 43]);
  swipe(5.5, 150, 30, [159, 37, 168, 41]);
  swipe(5.5, 169, 29, [186, 27]);
  swipe(6, 187, 8, [186, 30, 188, 44]);
  swipe(6, 148, 50, [149, 62], [169, 62, 191, 60]);
  run(66, 46, 13);
  run(108, 62, 9);
  run(160, 62, 15);
  run(189, 60, 7);

  if (ragSpot === 'ragRack') {
    // Mop handle, wringer bar and splayed strands.
    swipe(6, 92, 82, [97, 107, 101, 137]);
    swipe(5, 80, 143, [101, 140, 123, 139]);
    for (let i = -3; i <= 3; ++i) {
      const x = 102 + i * 6;
      swipe(3.6, x, 143 - i, [x + i, 158, x + i * 4 + 1, 169 - i % 2 * 4],
        [x + i * 5, 176, x + i * 6 - 2, 174 - i]);
    }
    swipe(5, 154, 100, [151, 124, 154, 157]);
    swipe(5, 140, 141, [154, 159], [166, 139]);
    run(116, 174, 12);
    run(155, 158, 10);
  } else {
    // Stall door, exposed feet, hinges, latch and hand-numbered panel.
    swipe(4, 50, 181, [52, 84], [98, 85, 153, 81], [154, 181]);
    swipe(3.5, 61, 86, [60, 166], [100, 166, 145, 164], [144, 84]);
    swipe(4, 48, 104, [62, 103]);
    swipe(4, 48, 149, [61, 148]);
    swipe(5, 135, 134, [135, 137]);
    swipe(6, 89, 106, [74, 103, 74, 128], [74, 147, 86, 145],
      [98, 144, 96, 119], [95, 106, 87, 106]);
    if (ragSpot === 'ragStall2') {
      swipe(6, 105, 114, [111, 99, 124, 107], [135, 117, 106, 143],
        [117, 143, 128, 142]);
    } else {
      swipe(6, 107, 116, [118, 106], [118, 127, 119, 144]);
      swipe(4, 109, 145, [128, 144]);
    }
    run(80, 145, 11);
    run(140, 165, 19);
    run(52, 181, 7);
  }

  // A folded cloth, with two layers left visible at the hem.
  swipe(3.4, 177, 113, [194, 99], [222, 105], [205, 120], [177, 113],
    [173, 120, 178, 124], [205, 131], [222, 116], [222, 106]);
  swipe(2.6, 178, 119, [205, 126], [221, 111]);
  swipe(2.4, 201, 102, [187, 115]);
  run(205, 131, 18);
  run(177, 124, 7);
  c.restore();
}

;
/* Bake once. Red holds the print, green the rivulets and blue the nap of the cloth. */
function drawCondensationPrint(ctx){
  const w=256,h=320,image=ctx.createImageData(w,h),pixels=image.data;
  const pressure=new Float32Array(w*h),grain=new Float32Array(256*256);
  let seed=0x100d;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let i=0;i<grain.length;i++)grain[i]=random()-.5;
  function noise(x,y){
    const a=Math.floor(x),b=Math.floor(y),i=(a+256*b)&65535;
    const s=x-a,t=y-b;
    return (1-t)*((1-s)*grain[i]+s*grain[(i+1)&65535])+
           t*((1-s)*grain[(i+256)&65535]+s*grain[(i+257)&65535]);
  }
  function sat(x){return Math.max(0,Math.min(1,x));}

  // Pressure islands rather than a filled outline. Swirling friction ridges
  // follow each pad's long axis and die away towards the unprinted joints.
  function pad(cx,cy,rx,ry,angle,force){
    const c=Math.cos(angle),s=Math.sin(angle),phase=6*random();
    const roundness=rx<16 ? .78 : .16;
    const dx=Math.ceil(Math.hypot(c*rx,s*ry)*1.15+4),dy=Math.ceil(Math.hypot(s*rx,c*ry)*1.15+4);
    for(let y=Math.max(0,cy-dy);y<=Math.min(h-1,cy+dy);y++){
      for(let x=Math.max(0,cx-dx);x<=Math.min(w-1,cx+dx);x++){
        const a=x-cx+noise(x/6,y/8)*4,b=y-cy+noise(x/7+67,y/7)*4;
        const u=a*c+b*s,v=b*c-a*s;
        const u2=u*u/(rx*rx),v2=v*v/(ry*ry);
        const d=u2+v2-roundness*u2*v2/(u2+v2+.01);
        if(d>1.25)continue;
        const px=u+2*Math.sin(.09*v+phase),py=.76*v+ry*.45;
        const loops=Math.sqrt(px*px+py*py);
        const ridge=Math.sin(2.19*loops+phase+1.6*noise(x/5,y/6));
        const contact=force*sat(1.48-1.15*d)*(.8+.2*ridge);
        const i=y*w+x;
        pressure[i]=Math.max(pressure[i],contact)+.16*Math.min(pressure[i],contact);
      }
    }
  }
  // Distal, middle and proximal segments. The thumb leaves just two.
  for(const p of [
    [62,43,12,18,-.34,.97],[74,78,10,18,-.34,.67],[87,116,12,23,-.29,.81],
    [123,25,13,19,-.12,1.02],[128,66,12,22,-.1,.86],[131,110,13,24,-.04,.82],
    [183,42,12,18,.18,.93],[176,79,10,19,.16,.64],[169,119,12,23,.2,.91],
    [232,86,10,16,.42,.93],[219,115,9,15,.46,.63],[206,144,10,18,.45,.71],
    [25,143,14,22,-.65,1.02],[50,176,12,23,-.65,.75],
    [93,155,22,17,-.48,.95],[130,149,25,19,-.07,.89],
    [167,157,21,19,.38,.84],[194,176,17,17,.37,.85],
    [139,191,74,57,.15,.32],[95,211,30,55,-.47,.96],
    [185,212,23,53,.39,.86],[156,248,28,20,.38,.72],[121,247,28,17,-.25,.62],
    [129,87,7,23,-.08,.43],[71,63,8,13,-.32,.36],[45,164,8,16,-.69,.37],
    [95,134,9,23,-.32,.41],[166,133,9,19,.2,.5]
  ])pad(...p);

  // Linked skin folds, tapering into the hollow at the centre of the palm.
  function fold(radius,...path){
    for(let k=2;k<path.length;k+=2){
      const x=path[k-2],y=path[k-1],dx=path[k]-x,dy=path[k+1]-y;
      const d=dx*dx+dy*dy;
      for(let b=Math.min(y,y+dy)-6;b<=Math.max(y,y+dy)+6;b++){
        for(let a=Math.min(x,x+dx)-6;a<=Math.max(x,x+dx)+6;a++){
          const t=sat(((a-x)*dx+(b-y)*dy)/d);
          const u=a-x-t*dx,v=b-y-t*dy;
          pressure[b*w+a]*=sat((Math.sqrt(u*u+v*v)+noise(a/3,b/4))/radius);
        }
      }
    }
  }
  fold(3,74,176,94,181,115,196,128,217,132,245);
  fold(2,78,171,105,175,135,185,154,201,178,216,186,220);
  fold(3,111,175,130,169,151,168,179,174,196,184,210,188);
  fold(1.7,143,253,149,222,148,205,141,190);
  fold(1.6,179,189,164,209,162,231);
  fold(1.7,71,193,91,209,99,225);
  fold(2,98,235,119,244,127,244,144,247);
  fold(1.6,130,234,141,227,164,222);
  fold(1.4,151,261,178,241);
  fold(1.4,116,89,127,87,140,88);
  fold(1.3,118,46,126,44,136,45);
  fold(1.3,70,101,81,95,91,94);
  fold(1.7,27,171,39,161,45,151);

  // Absorption varies from cloudy patches to dry pinholes. A faint downward
  // smear connects some of the broken ridges without filling the palm.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    if(!pressure[i])continue;
    const wet=pressure[i]+.81*noise(x/12,y/15)+.56*noise(x/3,y/4)+.42*(random()-.5);
    pressure[i]=sat(1.32*wet-.28);
  }
  for(let i=w*h-1;i>=8*w;i--){
    pressure[i]=Math.max(pressure[i],.32*pressure[i-w]+.20*pressure[i-3*w]+.14*pressure[i-8*w]);
  }

  function bead(cx,cy,r,light){
    for(let y=Math.floor(cy-r*1.4);y<=cy+r*1.4;y++){
      for(let x=Math.floor(cx-r);x<=cx+r;x++){
        const u=x-cx,v=(y-cy)/1.4;
        const d=Math.sqrt(u*u+v*v)/r;
        const i=y*w+x;
        pressure[i]=Math.max(pressure[i],light*sat(3-3*d)*(.77+.23*(cy-y)/r));
      }
    }
  }
  function run(x,y,length,r){
    const end=y+length;
    for(;y<end;y++){
      x+=.045+.24*(random()-.5);
      bead(x,y,r*(.29+.31*random()),.36+.42*random());
    }
    bead(x,end,r,.95);
  }
  run(61,54,61,1.8);
  run(27,158,36,2.3);
  run(114,250,58,2.7);
  run(158,253,24,2);
  run(181,233,57,1.9);
  run(228,94,27,1.7);
  for(let k=0;k<4200;k++){
    const x=6+Math.floor(random()*244),y=6+Math.floor(random()*308);
    if(pressure[y*w+x]>.47)bead(x+random()*10-5,y+random()*13-5,.55+random()**4*1.2,.45+.55*random());
  }
  for(let i=0;i<pressure.length;i++){
    const v=Math.round(255*sat(pressure[i]));
    const x=i%w,y=Math.floor(i/w);
    const arc=y+7*Math.sin(x*.033)+.053*x+2*noise(x/24,y/15);
    const stripe=noise(x/84,arc*.84)*.68+noise(x/21,arc*.34)*.33;
    const drip=noise(x+.8*noise(x/38,y/36),y/32);
    const droplet=Math.max(0,noise(x,y)-.394);
    pixels[i*4]=v;
    pixels[i*4+1]=255*sat(.45+.12*noise(x/19,y/29)+.16*noise(x,y)+
      Math.max(drip-.22,0)*.92+droplet*3.2);
    pixels[i*4+2]=255*sat(.5+stripe);
    pixels[i*4+3]=255;
  }
  ctx.putImageData(image,0,0);
}
// Two 240 x 72 strips for the upstairs glass. The colour channels are masks
// for chalk, rust-red fingertips and hairline scratches. Only redrawn on input.
function drawRollInk(c,letters,order){
  c.fillStyle='#000';c.fillRect(0,0,240,144);
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round';
  let seed=13;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function mark(x,y,letter,size,colour,tilt){
    c.save();c.translate(x,y);c.rotate(tilt);c.transform(1,0,-.075,1,0,0);
    c.fillStyle=colour;c.font='bold '+size+'px Gungsuh, Batang, serif';
    c.fillText(letter,0,2,size+3);
    c.globalAlpha=.22;c.fillText(letter,-1,3,size+3);
    c.restore();
  }
  for(let i=0;i<3;i++){
    const x=40+80*i,tilt=[-.063,.028,-.038][i];
    // Entered strokes leave a wet trail over the empty writing lines.
    if(i<order.length){
      mark(x,31,letters[order[i]],44,'#00ff00',tilt);
      for(let n=0;n<4;n++){
        const u=x+rand()*26-13;
        c.fillStyle='#005100';c.fillRect(u,47,rand()*1.3+.35,5+rand()*15);
      }
    }
    c.strokeStyle=i===order.length?'#879700':'#0000b3';
    c.lineWidth=i===order.length?2:1.3;c.beginPath();c.moveTo(x-22,56);
    c.lineTo(x+3,55);c.lineTo(x+21,55+tilt*19);c.stroke();
    const used=order.includes(i);
    mark(x,107,letters[i],41,used?'#450000':'#ff0000',tilt);
    // Slightly broken finger circles, with a thinner returning stroke.
    for(let j=0;j<2;j++){
      c.strokeStyle=used?'#000053':j?'#00007a':'#0000e8';
      c.lineWidth=j?.92:1.68;c.beginPath();
      for(let k=0;k<90;k++){
        const a=(k/89*6.1)+i*2.1+j*.58;
        const r=(j?29.5:31)+Math.sin(3*a+i)*.72+rand()*.47;
        const u=x+r*Math.cos(a),v=108+r*Math.sin(a);
        if(!k || (j && rand()<.08))c.moveTo(u,v);else c.lineTo(u,v);
      }
      c.stroke();
    }
  }
  c.fillStyle='#00000088';
  for(let i=0;i<1790;i++)c.fillRect(240*rand(),144*rand(),.2+rand()*1.45,.4+rand());
}

;
/* The medical cabinet's 600 × 390 lending slip, in local atlas coordinates. */
function drawCabinetCard(c){
  const ink='#392e21',rule='#576450',blue='#1e4a72',paint='#204d81';
  const vermilion='#a33728',cream='#fff1c9',serif='Batang, "AppleMyungjo", serif';
  let seed=199803;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
  function edge(color,size){c.lineWidth=size;c.strokeStyle=color;c.stroke();}
  function trace(points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  }
  function line(points,color,size=1){trace(points);edge(color,size);}
  function shape(points,fill,color=ink,size=1.8){
    trace(points);c.closePath();c.fillStyle=fill;c.fill();
    if(color)edge(color,size);
  }
  function oval(x,y,rx,ry,fill,color,size=1.6){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(color)edge(color,size);
  }
  function label(s,x,y,size,width,color=ink,font='"Malgun Gothic","Apple SD Gothic Neo",sans-serif'){
    c.font='bold '+size+'px '+font;c.fillStyle=color;c.fillText(s,x,y,width);
  }
  function shade(r,...colors){
    const g=c.createLinearGradient(0,-r,0,r);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function note(s,x,tilt){
    c.save();c.translate(x,265);c.rotate(tilt);
    label(s,0,0,22,238,blue,'Gungsuh, Batang, serif');
    c.restore();
  }
  c.save();
  c.beginPath();c.rect(0,0,600,390);c.clip();
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineCap='round';
  const stock=c.createLinearGradient(0,0,560,390);
  ['#c9b183','#efe0ba','#f4e8c8','#e8d8b1','#cdb78f'].forEach((s,i)=>stock.addColorStop(i/4,s));
  rect(0,0,600,390,stock);
  // Old twin rule, a faded central fold and a slightly misaligned ink seal.
  rect(295,0,4,390,'#7057320e');rect(299,0,2,390,'#fff7dc52');
  c.strokeStyle=rule;c.lineWidth=2.3;c.strokeRect(14,14,572,362);
  c.lineWidth=1;c.strokeRect(18,18,564,354);
  rect(18,86,564,2.8,rule);rect(18,91,564,1,rule);
  rect(299,92,1.5,194,'#536451b8');rect(18,286,564,2,rule);
  c.lineWidth=1.6;c.strokeRect(38,34,95,36);
  label('보건실',85,52,22,84,rule,serif);
  label('교구 대출표',300,52,42,298,ink,serif);
  c.save();c.translate(521,53);c.rotate(-.17);
  oval(0,0,29,29,null,vermilion,3.1);oval(-.6,.4,24,24,null,vermilion,1.4);
  label('03',0,1,33,40,vermilion,'Georgia,serif');
  for(let i=0;i<120;i++){
    const a=rand()*Math.PI*2,r=rand()*31;
    rect(r*Math.cos(a),r*Math.sin(a),.5+rand()*2,1.1,'#ead8b49e');
  }
  c.restore();

  // Turned brass pin, viewed slightly from the slotted end. The thread
  // and the knurl on the crown are separate from the painted alignment line.
  c.save();c.translate(157,154);c.rotate(-.19);
  const brass=shade(18,'#906330','#f9d586','#c6903c','#976025','#69411e');
  const knurl=shade(30,'#84501e','#e5b756','#be802a','#6f381b');
  oval(4,19,103,9,'#63401d25');
  shape([-66,-15,21,-15,31,-13,79,-13,85,-10,94,-10,99,-12,108,-7,
         108,7,99,12,94,10,85,10,79,13,31,13,21,15,-66,15],brass);
  line([83,-9,84,8,88,10],ink,1.3);
  line([95,-9,96,9],ink,1.4);
  for(let x=76;x>=28;x-=8){
    shape([x-4,-13,x-1,-16,x+2,-15,x+6,13,x+3,16,x,15],brass,'#5e381a',1.3);
    line([x-1,-12,x+1,-2],cream,1.3);
  }
  shape([-53,-15,-47,-19,-13,-19,-9,-16,-9,16,-13,19,-47,19,-53,15],brass);
  shape([-23,-19,-14,-19,-12,-13,-12,14,-15,19,-24,19,-21,10,-22,2,-20,-8],
        paint,'#19375d',1);
  line([-21,-12,-16,-12],'#829fc0',2);
  line([-43,-12,-27,-12],cream,2);
  shape([-85,-30,-63,-30,-55,-25,-53,-15,-53,15,-55,25,-63,30,-85,30],knurl);
  for(let y=-27;y<=27;y+=4){
    line([-81,y,-61+Math.abs(y)*.13,y+.6],'#57351b',1.1);
    line([-80,y+1.2,-62+Math.abs(y)*.13,y+2],'#ffdb896e',1.1);
  }
  oval(-83,0,15,30,'#945925',ink,2);
  oval(-87,0,14,27,'#e5b85d',ink,1.8);
  oval(-87,0,11,24,null,'#f7d480',1.4);
  shape([-94,-23,-88,-27,-81,24,-87,27],'#382820','#6f441f',1);
  line([-87,-25,-80,20],cream,1.5);
  c.restore();

  // Short, fluted cherry handle, dark collar, a flat-ground blade and
  // cobalt paint left on both the grip and the tip.
  c.save();c.translate(441,154);c.rotate(-.2);
  const metal=shade(10,'#5b625b','#e0e2d6','#a5aaa1','#596064');
  const cherry=shade(28,'#813224','#d76f50','#ac452f','#8b3023','#56221d');
  oval(-2,19,113,8,'#63401d25');
  shape([-9,-7,86,-7,98,-10,115,-12,115,12,98,10,86,7,-9,7],metal);
  line([15,-3,85,-3,99,-7,112,-8],cream,1.5);
  shape([84,0,99,-4,114,-5,114,10,99,8,86,5],'#575b53',null);
  shape([100,-10,114,-11,114,4,110,1,108,6,105,2,104,-2,100,-3],paint,null);
  line([114,-11,114,11],ink,2.1);
  shape([-18,-13,9,-13,16,-9,16,9,9,13,-18,13],metal);
  line([9,-11,9,11],'#505147',1.4);
  oval(-109,0,8,16,'#312e29',ink);
  shape([-111,-14,-106,-22,-93,-27,-61,-29,-35,-26,-19,-21,-8,-22,
         -8,22,-19,21,-35,26,-61,29,-93,27,-106,22,-111,14],cherry);
  for(const y of [-18,-4,12,20]){
    const k=y*.8;
    line([-97,k,-87,y,-46,y,-27,k],'#57271e',4.4);
    line([-96,k-1,-86,y-1,-48,y-1,-28,k-1],'#332921',2.4);
    line([-92,k+3,-85,y+3,-48,y+3,-34,k+3],'#ed977667',1.5);
  }
  shape([-18,-25,-14,-28,-5,-28,1,-21,3,-13,3,13,1,21,-5,28,-14,28,-18,25],
        shade(28,'#242323','#51493b','#28231f'));
  line([-9,-26,-8,-16,-8,17,-10,26],'#e6ae4c',3.2);
  shape([-85,-15,-80,-14,-75,-19,-68,-13,-61,-13,-64,-7,-69,-4,
         -69,4,-73,7,-77,-5,-85,-8],paint,'#19375d',1.2);
  oval(-58,-8,3.6,3.1,paint);oval(-51,-13,2.1,2.6,paint);
  oval(-86,-2,1.8,2.2,paint);line([-79,-11,-74,-14],'#8396b2',1.6);
  c.restore();

  label('황동 핀 · 분실',158,229,27,251);
  label('일자드라이버 · 미반납',441,229,26,258);
  note('해골 표본 옮긴 날',158,-.034);
  note('이젤 수리 · 청색 얼룩',441,.019);
  label('심장 뒷면에서 파란 선이 끊겨 있음.',300,313,23,521,blue,serif);
  label('모형 어깨에 흰 실밥 한 올.',300,348,25,513,ink,serif);
  for(let i=0;i<2600;i++){
    rect(rand()*600,rand()*390,.6+rand()*2,.45+rand(),i%3?'#56391919':'#fff7da45');
  }
  c.restore();
}

;
// Enamel caretaker tag on the old brass plate. Leave the edge transparent
// so the rounded Blender insert and its metal lip are still visible.
function drawStallTag(ctx){
  ctx.save();
  ctx.fillStyle='#183d37';ctx.fillRect(0,0,332,127);
  ctx.lineWidth=3;ctx.strokeStyle='#b6b39a';ctx.strokeRect(4,4,324,119);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#e3dabb';ctx.font='bold 57px Malgun Gothic, sans-serif';
  ctx.fillText('1-A  청소 당번',166,64,298);
  for(let i=1;i<221;i++){
    ctx.fillStyle=i%2?'#382c2060':'#ffffe337';
    ctx.fillRect((i*48.41)%330,(i*i*17.34)%125,.7+(i%5),1.5);
  }
  ctx.restore();
}
function drawStallNumber(ctx){
  ctx.save();
  ctx.fillStyle='#203e3b';ctx.fillRect(0,0,224,135);
  ctx.strokeStyle='#c4c6ae';ctx.lineWidth=3;ctx.strokeRect(5,5,214,125);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#e1dfc4';ctx.font='bold 106px Arial, sans-serif';
  ctx.fillText('03',111,72);
  for(const x of [22,202]){
    ctx.beginPath();ctx.arc(x,67,7,0,Math.PI*2);ctx.fillStyle='#c5bda0';ctx.fill();
    ctx.fillStyle='#4e5044';ctx.fillRect(x-5,66,10,3);
  }
  ctx.restore();
}
/* Small wet impression on the cubicle door. The caller sets the atlas origin. */
function drawStallPrint(ctx){
  const n=168,mask=new Float32Array(n*n),grain=new Float32Array(n*n);
  let seed=30444;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let i=0;i<grain.length;i++)grain[i]=random()-.5;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function noise(x,y){
    const a=x|0,b=y|0,i=b*n+a,u=x-a,v=y-b;
    return (1-v)*(grain[i]*(1-u)+grain[i+1]*u)+v*(grain[i+n]*(1-u)+grain[i+n+1]*u);
  }

  // Vary the pressure radius down each phalanx. Negative strokes lift
  // moisture out of the palm along the major and branching skin folds.
  function stroke(force,...knots){
    for(let k=3;k<knots.length;k+=3){
      const x=knots[k-3],y=knots[k-2],r=knots[k-1];
      const dx=knots[k]-x,dy=knots[k+1]-y,dr=knots[k+2]-r;
      const span=dx*dx+dy*dy,margin=Math.ceil(Math.max(r,r+dr)*1.2+2);
      for(let b=Math.max(0,Math.min(y,y+dy)-margin);b<=Math.min(n-1,Math.max(y,y+dy)+margin);b++){
        for(let a=Math.max(0,Math.min(x,x+dx)-margin);a<=Math.min(n-1,Math.max(x,x+dx)+margin);a++){
          const i=b*n+a;
          const u=a-x+2*noise(a/5,b/5),v=b-y+2*noise(a/4+51,b/5);
          const t=clamp((u*dx+v*dy)/span),radius=r+dr*t;
          const d=Math.hypot(u-t*dx,v-t*dy)/radius;
          if(d>1.15)continue;
          if(force<0)mask[i]*=1+force*clamp(1.5-1.5*d);
          else mask[i]=Math.max(mask[i],force*clamp((1.14-d)*2.7));
        }
      }
    }
  }
  // Little finger to index, then the thumb with its wide pad.
  stroke(1,19,46,6,22,52,5);
  stroke(.77,27,60,4,30,66,5);
  stroke(.88,34,73,5,40,82,6);
  stroke(1,46,25,7,48,34,6);
  stroke(.83,51,44,5,54,52,6);
  stroke(.94,56,62,6,60,74,7);
  stroke(1,81,13,8,81,24,7);
  stroke(.86,80,36,6,80,46,7);
  stroke(.99,79,56,6,79,70,7);
  stroke(1,118,26,7,115,35,6);
  stroke(.86,111,46,6,108,54,5);
  stroke(.98,105,62,6,100,77,8);
  stroke(1,148,77,8,142,85,8);
  stroke(.82,133,93,6,123,105,9);

  // A cupped palm makes most contact around the outer edge and heel.
  stroke(.57,77,98,31,79,112,34);
  stroke(.89,48,91,10,62,83,11,79,82,10,97,85,12);
  stroke(.95,48,94,9,54,119,12,67,134,13,80,138,10);
  stroke(.98,115,107,13,106,121,16,94,136,14);
  stroke(.71,56,106,9,68,115,9,75,127,6);
  stroke(.65,103,96,7,89,103,5);
  stroke(-.49,80,108,7,82,119,8);
  stroke(-.89,39,97,1,61,91,2,80,95,1.6,93,104,.7);
  stroke(-.92,55,121,.6,75,109,1.6,91,100,2.2,111,97,1);
  stroke(-.9,109,96,1,98,106,1.8,90,120,2,87,130,.6);
  stroke(-.82,52,100,.8,65,115,1,78,126,.7);
  stroke(-.77,71,141,.7,88,135,1.5,100,126,.9);
  stroke(-.58,102,123,1.1,118,118,.7);
  stroke(-.65,88,83,.8,79,90,1.2,72,95,.8);
  stroke(-.75,114,104,.5,101,117,1.2,98,126,.4);
  stroke(-.95,54,76,1,63,73,1);
  stroke(-1,72,51,1,86,51,1.4);
  stroke(-.88,99,58,.7,112,62,1.6);
  stroke(-1,129,90,1.6,140,98,1);

  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
    const i=y*n+x;
    if(!mask[i])continue;
    const u=x+1.5*Math.sin(.19*y),v=y+3*noise(x/5,y/7);
    const whorl=Math.sin(2.7*Math.hypot(u-104,(v-111)*.78)+2*noise(x/3,y/4));
    const oil=.79*noise(x/7,y/8)+.51*noise(x/2,y/3)+.4*grain[i];
    mask[i]=clamp(mask[i]*1.13-.17+oil+.16*whorl);
  }
  // A slight downward slide as the hand comes away from the enamel.
  for(let i=mask.length-1;i>=5*n;i--){
    mask[i]=Math.max(mask[i],.28*mask[i-n]+.14*mask[i-3*n]+.1*mask[i-5*n]);
  }
  function trickle(x,y,end,r){
    for(;y<end;y++){
      x+=.25*(random()-.43);
      const i=n*y+Math.floor(x),f=x%1,wet=.34+.61*random();
      mask[i]=Math.max(mask[i],wet*(1-f));
      mask[i+1]=Math.max(mask[i+1],wet*f);
    }
    const a=Math.round(x);
    stroke(.95,a,end-2,.8,a,end,r);
  }
  trickle(18,48,77,1.7);
  trickle(120,30,70,1.3);
  trickle(146,82,133,2.1);
  for(let k=0;k<1800;k++){
    const x=8+Math.floor(random()*152),y=8+Math.floor(random()*152);
    if(mask[y*n+x]<.45)continue;
    const i=(y+Math.floor(random()*11)-3)*n+x+Math.floor(random()*11)-5;
    mask[i]=Math.max(mask[i],.26+.54*random());
  }

  // fillRect respects the atlas transform. Adjacent pixels sharing the
  // same opacity use one draw call, without needing a canvas readback.
  ctx.save();
  ctx.fillStyle='#fff';
  for(let y=0;y<n;y++){
    for(let x=0;x<n;){
      const level=Math.round(mask[y*n+x]*24);
      const start=x++;
      while(x<n&&Math.round(mask[y*n+x]*24)===level)x++;
      if(level){ctx.globalAlpha=level/24;ctx.fillRect(start,y,x-start,1);}
    }
  }
  ctx.restore();
}

;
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

;
/* The game rules advance the four rounds on the server. The same recording is
   cued from that clock on each client, including after a pause or reconnect. */
function createMusicRoomPiano(context, recording, destination=context.destination) {
  const source = context.createMediaElementSource(recording);
  const filter = context.createBiquadFilter();
  const delay = context.createDelay(.04);
  const output = context.createGain();
  const flutter = context.createOscillator();
  const depth = context.createGain();
  const echoDelay = context.createDelay(.3);
  const echoFilter = context.createBiquadFilter();
  const echoLevel = context.createGain();
  const echoDrift = context.createGain();
  filter.type = 'lowpass';
  filter.Q.value = .55;
  delay.delayTime.value = .01;
  depth.gain.value = 0;
  output.gain.value = 0;
  flutter.frequency.value = .82;
  echoFilter.type = 'lowpass';
  echoFilter.frequency.value = 1650;
  echoFilter.Q.value = .5;
  echoDelay.delayTime.value = .157;
  echoDrift.gain.value = .0021;
  echoLevel.gain.value = 0;
  flutter.connect(depth).connect(delay.delayTime);
  flutter.connect(echoDrift).connect(echoDelay.delayTime);
  source.connect(filter).connect(delay).connect(output);
  const pan = context.createStereoPanner?.();
  if(pan) output.connect(pan).connect(destination);
  else output.connect(destination);
  filter.connect(echoDelay).connect(echoFilter).connect(echoLevel).connect(output);
  flutter.start();
  recording.preservesPitch = true;
  let wanted = false, unlocked = false, pending = false, stopTimer = 0;
  let lastRound = -1, lastStart = 0, lastLevel = -1, lastInside = null;
  let retryAt = 0, lastPan = 0, nextClockCheck = 0, lastClockSample = -1;

  function play(userGesture = false) {
    if (pending || !recording.paused || (!userGesture && performance.now() < retryAt)) return;
    pending = true;
    recording.play().then(() => {
      unlocked = true;
      if (!wanted) recording.pause();
    }).catch(() => {retryAt = performance.now() + 2500;})
      .finally(() => {pending = false;});
  }
  function unlock() {
    // A quiet user-initiated start unlocks media on mobile browsers. Streaming
    // and the audio graph are reused when the upstairs ritual begins.
    if (!unlocked || (wanted && recording.paused && !recording.ended)) play(true);
  }
  function silence() {
    if (!wanted) return;
    wanted = false;
    lastRound = -1;
    lastLevel = -1;
    output.gain.setTargetAtTime(0,context.currentTime,.009);
    stopTimer = setTimeout(() => {if (!wanted) recording.pause();},50);
  }
  function leave() {
    lastInside = null;
    silence();
  }
  function update(music, gameTime, time, inside, distance, direction=0, transitionGain=1) {
    const round = music.round;
    if (music.sealed || music.progress===3 || gameTime < music.hushUntil || (round && gameTime>=music.due)) {
      silence();return;
    }
    if (!wanted) {
      clearTimeout(stopTimer);
      wanted = true;
    }
    if (!Number.isFinite(recording.duration) || recording.duration <= 0) {play();return;}
    const duration = recording.duration;
    const changed = round !== lastRound || music.startedAt !== lastStart;
    // Match the browser's decoded MP3 length (some decoders expose encoder
    // padding) to the shared, full-performance deadline on the room server.
    const span = round ? ELISE_SCORE.roundDurationsMs[round-1] : 0;
    const position = round ? duration*Math.max(0,1-(music.due-gameTime)/span) : 0;
    if (changed) {
      recording.loop = round===0;
      recording.playbackRate = round ? duration*1000/span : 1;
      recording.currentTime = position;
      depth.gain.setTargetAtTime([0,0,.00025,.00065,.0015][round] || 0,context.currentTime,.16);
      echoLevel.gain.setTargetAtTime([.035,.02,.05,.10,.16][round] || 0,context.currentTime,.18);
      lastRound = round;
      lastStart = music.startedAt;
    }
    if (changed || (round && time>=nextClockCheck && gameTime!==lastClockSample)) {
      // Recover from an audio device stall or a delayed room snapshot. Small
      // network timing differences should never interrupt a phrase.
      if (!changed && !recording.seeking && Math.abs(recording.currentTime-position)>.85)
        recording.currentTime=position;
      lastClockSample=gameTime;
      nextClockCheck=time+1500;
    }
    // An ended element restarts at zero on play(). Only the server may begin
    // the next ritual performance. The distant lead-in can loop freely.
    if (!recording.ended || changed) play();
    // Smooth distance changes; skip stationary updates to keep the audio
    // automation queue bounded on slower devices.
    const level = .62 / (1+.15*distance) * (inside ? 1 : .66) *
      (music.steadyBy ? .55 : 1) * transitionGain;
    if(pan && Math.abs(lastPan-direction)>.025){
      pan.pan.setTargetAtTime(direction,context.currentTime,.10);
      lastPan=direction;
    }
    if (Math.abs(level-lastLevel) > .002 || lastInside!==inside) {
      output.gain.setTargetAtTime(level,context.currentTime,.085);
      filter.frequency.setTargetAtTime(inside ? 8200 : 1100 + 3400/(1+distance*.18),context.currentTime,.12);
      lastLevel = level;
      lastInside = inside;
    }
  }
  return {unlock,silence,leave,update};
}

;
/* The exploration score is streamed by one looping media element for both days. */
function createSchoolTheme(context, recording, destination=context.destination) {
  const source = context.createMediaElementSource(recording);
  const output = context.createGain();
  const explorationLevel = .24;
  output.gain.value = 0;
  source.connect(output).connect(destination);
  recording.loop = true;

  let level = 0, unlocked = false, starting = false, pauseTimer = 0, retryAt = 0;

  function play(gesture = false) {
    if (starting || !recording.paused || (!gesture && (!unlocked || performance.now() < retryAt))) return;
    starting = true;
    recording.play().then(() => {
      unlocked = true;
      retryAt = 0;
      if (level === 0) recording.pause();
    }).catch(() => {
      retryAt = performance.now() + 1500;
    }).finally(() => { starting = false; });
  }

  function unlock() {
    // Start in the original input event even when the game enters a room asynchronously.
    if (!unlocked || level > 0) play(true);
  }

  function silence() {
    if (level === 0) return;
    level = 0;
    output.gain.setTargetAtTime(0, context.currentTime, .008);
    pauseTimer = setTimeout(() => { if (level === 0) recording.pause(); }, 55);
  }

  function update(day, music, distance, transmission, hasBook) {
    let desired = explorationLevel;
    if (day === 2 && !music.sealed && (hasBook || music.startedAt)) {
      const near = Math.max(0, Math.min(1, (26 - distance) / 14)) * transmission;
      // Keep the theme on the ground floor. At the piano, leave the door's
      // silence and the four performances entirely to the diegetic score.
      desired *= 1 - near * (music.startedAt ? 1 : .88);
    }
    if (desired <= .001) { silence(); return; }
    if (level === 0 || Math.abs(desired - level) >= .002) {
      clearTimeout(pauseTimer);
      level = desired;
      output.gain.setTargetAtTime(level, context.currentTime, .16);
    }
    if (context.state === 'running') play();
  }

  function reset() {
    clearTimeout(pauseTimer);
    level = 0;
    output.gain.cancelScheduledValues(context.currentTime);
    output.gain.setValueAtTime(0, context.currentTime);
    recording.pause();
    if (recording.readyState > 0) recording.currentTime = 0;
  }
  return {unlock, update, silence, reset};
}

;
function createWashroomAudio(context, world, destination=context.destination) {
  const entry=world.floors[1].doors.find(door=>door.room==='restroom');
  const basins=[0,1].map(i=>({
    tap:world.spots['tap:'+(i+1)], stall:world.spots['stall:'+(i+1)],
    running:false, plugged:false, open:true, flow:null
  }));
  const voices=new Set();
  let noiseBuffer, primed=false, previouslyInside=false, doorOpen=true, nextMix=0;
  function noise() {
    if(!noiseBuffer){
      const rate=context.sampleRate;
      noiseBuffer=context.createBuffer(1,2*rate,rate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    return noiseBuffer;
  }
  function voice() {
    const gain=context.createGain(), pan=context.createStereoPanner?.();
    if(pan)gain.connect(pan).connect(destination);else gain.connect(destination);
    const v={gain,pan,nodes:pan?[gain,pan]:[gain],sources:[]};
    voices.add(v);
    return v;
  }
  function remove(v) {
    if(!voices.delete(v))return;
    for(const source of v.sources){source.onended=null;source.stop();source.disconnect();}
    for(const node of v.nodes)node.disconnect();
  }
  function locate(v,spot,camera,level) {
    const dx=(spot.targetX??spot.x)-camera.x,dz=(spot.targetZ??spot.z)-camera.z;
    const d=Math.hypot(dx,dz),now=context.currentTime;
    v.gain.gain.setTargetAtTime(level/(1+.30*d*d),now,.035);
    const right=(-dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/Math.max(.65,d);
    v.pan?.pan.setTargetAtTime(.82*right,now,.035);
  }
  function filter(type,hz,q) {
    const node=context.createBiquadFilter();
    node.type=type;node.frequency.value=hz;node.Q.value=q;
    return node;
  }
  function startFlow(index) {
    const v=voice(), stream=context.createBufferSource();
    v.gain.gain.value=0;
    stream.buffer=noise();stream.loop=true;stream.playbackRate.value=1+index*.013;
    function band(hz,q){
      const f=filter('bandpass',hz,q),g=context.createGain();
      g.gain.value=0;stream.connect(f).connect(g).connect(v.gain);v.nodes.push(f,g);
      return {volume:g.gain,frequency:f.frequency};
    }
    // A thin jet strikes bare china; the impact grows rounder as the bowl fills.
    v.jet=band(3400,.72);v.splash=band(1900,.95);v.drain=band(320,2.3);
    v.sources.push(stream);stream.start(0,index*.73);
    return v;
  }
  function water(b,index,state,clock,camera) {
    const depth=Math.sqrt(world.basinVolume(state,index,clock));
    const draining=!b.plugged && depth>.009;
    if(!b.running && !draining){
      if(b.flow){remove(b.flow);b.flow=null;}
      return;
    }
    const v=b.flow??=startFlow(index),now=context.currentTime;
    locate(v,b.tap,camera,1);
    v.jet.volume.setTargetAtTime(b.running?.075:0,now,.065);
    v.splash.volume.setTargetAtTime(b.running?.15*(1+.10*Math.sin(now*15.7+index)):0,now,.065);
    v.splash.frequency.setTargetAtTime(2100-1300*depth,now,.065);
    const drainLevel=draining?Math.min(1,8.3*depth):b.plugged&&depth>.995&&b.running?.22:0;
    v.drain.volume.setTargetAtTime(.13*drainLevel*(1+.18*Math.sin(now*11.9)*Math.sin(now*3.7)),now,.065);
    v.drain.frequency.setTargetAtTime(270+100*depth+60*Math.sin(now*9.3+index),now,.065);
  }
  function effect(kind,on,spot,camera) {
    const v=voice(), now=context.currentTime;
    v.gain.gain.value=0;locate(v,spot,camera,1);
    let lastEnd=0;
    function burst(hz,to,duration,level,delay=0) {
      const t=now+delay,n=to?context.createOscillator():context.createBufferSource();
      const envelope=context.createGain();v.sources.push(n);v.nodes.push(envelope);
      if(to){
        n.type='triangle';n.frequency.setValueAtTime(hz,t);n.frequency.exponentialRampToValueAtTime(to,t+duration);
        n.connect(envelope);
      }else{
        n.buffer=noise();const band=filter('bandpass',hz,.85);v.nodes.push(band);n.connect(band).connect(envelope);
      }
      envelope.gain.setValueAtTime(.0001,t);
      envelope.gain.linearRampToValueAtTime(level,t+Math.min(.012,duration*.18));
      envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
      envelope.connect(v.gain);n.start(t);n.stop(t+duration);
      if(delay+duration>=lastEnd){
        lastEnd=delay+duration;v.last=n;
      }
    }
    if(kind==='stall'){
      burst(1050,0,.29,.22);burst(on?540:420,on?386:490,.24,.065);
      burst(1560,0,.065,.31,on?0:.25);burst(225,95,.075,.13,on?0:.25);
    }else if(kind==='entry'){
      burst(820,0,.43,.30);burst(164,76,.12,.18,on?.02:.32);
    }else if(kind==='tap'){
      burst(1760,0,.075,.21);burst(on?840:690,on?1080:490,.083,.064);
    }else{
      burst(1150,0,.08,.15);burst(720,430,.076,.064);
    }
    v.last.onended=()=>remove(v);
  }
  function silence() {
    if(!primed && !voices.size)return;
    for(const v of voices)remove(v);
    for(const b of basins)b.flow=null;
    primed=false;previouslyInside=false;nextMix=0;
  }
  function update(state,clock,camera,inside) {
    const atEntrance=camera.floor===1 && Math.hypot(camera.x-entry.x,camera.z-entry.z)<=2.6;
    if(!state || context.state!=='running' || (!inside && !atEntrance)){silence();return;}
    const mix=context.currentTime>=nextMix || inside!==previouslyInside;
    if(mix)nextMix=context.currentTime+.055;
    if(primed && state.entryOpen!==doorOpen)effect('entry',state.entryOpen,entry,camera);
    doorOpen=state.entryOpen;
    for(let i=0;i<basins.length;i++){
      const b=basins[i],running=state.taps[i],plugged=state.plugs[i],open=state.stalls[i];
      if(primed && inside && previouslyInside){
        if(b.running!==running)effect('tap',running,b.tap,camera);
        if(b.plugged!==plugged)effect('plug',plugged,b.tap,camera);
        if(b.open!==open)effect('stall',open,b.stall,camera);
      }
      const flowChanged=running!==b.running || plugged!==b.plugged;
      b.running=running;b.plugged=plugged;b.open=open;
      if(inside && (mix || flowChanged || !primed))water(b,i,state,clock,camera);
      if(!inside && b.flow){remove(b.flow);b.flow=null;}
    }
    primed=true;previouslyInside=inside;
  }
  return {update,silence};
}

;
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('scene'), dlg = $('dialog'), keys = new Set(), padPointers = new Map();
  let renderer, game = null, seat = 'p1', camera = {...WORLD.title};
  let panel = 'home', session = null, generation = 0, syncing = false, pending = [], retryPacket=null, seq=0, peerAway=false;
  const departureDuration=6600,shroudDuration=3800;
  let departure=null,shroud=null;
  let soloClock = Date.now(), hudAt = 0, frameAt = 0, stepAt = 0, lastTime = 0, lastFoot = 0;
  const previewMuted=new URLSearchParams(location.search).get('muted')==='1';
  const soundKey='old-school-sound';
  const recordings=[$('schoolPiano'),$('schoolTheme')],oneShots=new Set();
  let quality = 'normal', sound = !previewMuted && readSound(), audioCtx, masterGain, suspendRequested=false;
  let pianoTrack, themeTrack, toastTimer, dayTimer, mapFloor = 2, selectedRoom = 'music';
  let lastPage='';
  let showSounds = true, routes=false, drag = null, pendingLookup = false, reconnecting=null;
  let modelCell='', nextDrip=0, washroomTrack;
  let wiping=null;
  let instrument=null;
  let mixer=null;
  let calling=null;
  let heardWash=false, lastKnock=0, lastScare=0, lastAnswer=0, waitingFor=0, replyBeat=0;
  const switchClips=new Map();
  const noteHz = {도:261.63,레:293.66,미:329.63,파:349.23,솔:392,라:440,시:493.88};
  const setText = (node,value) => {if (node.textContent !== value) node.textContent = value;};
  const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const own = () => game?.players[seat];
  const readingSolo=(view=panel)=>!session && (view==='journal'||view==='inspect'||view==='map');
  const isPlaying = () => game?.phase === 'active' && !panel;
  function toast(message) {
    if (!message) return;
    $('toast').textContent = message;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').textContent = '', Math.max(3200,Math.min(7100,message.length*108)));
  }
  function readSound(){
    // A file URL or a private window may allow only a tab-local setting.
    try{if(typeof history.state?.schoolSoundFallback==='boolean')return history.state.schoolSoundFallback;}catch{}
    for(const storage of ['sessionStorage','localStorage']){
      try{
        const saved=window[storage].getItem(soundKey);
        if(saved==='on' || saved==='off')return saved==='on';
      }catch{}
    }
    return true;
  }
  function saveSound(){
    if(previewMuted)return;
    const choice=sound?'on':'off';
    let stored=false;
    try{localStorage.setItem(soundKey,choice);stored=true;}catch{}
    try{
      if(stored)sessionStorage.removeItem(soundKey);
      else {sessionStorage.setItem(soundKey,choice);stored=true;}
    }catch{}
    try{
      const state={...history.state};
      if(!stored)state.schoolSoundFallback=sound;
      else if('schoolSoundFallback' in state)delete state.schoolSoundFallback;
      else return;
      history.replaceState(state,'');
    }catch{}
  }
  function showSound(){
    const button=$('audio');
    button.textContent='음향 '+(sound?'켬':'끔');
    button.setAttribute('aria-pressed',String(sound));
    button.disabled=false;
  }
  function enableOutput(){
    if(!sound || document.hidden || !audioCtx)return;
    for(const media of recordings)media.muted=false;
    masterGain.gain.value=1;
    // A quick off/on can precede the browser's suspend state notification.
    if(suspendRequested || audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
    suspendRequested=false;
  }
  function silenceOutput(){
    if(masterGain)masterGain.gain.value=0;
    for(const cancel of oneShots)cancel();
    for(const media of recordings){media.muted=true;media.pause();}
    pianoTrack?.silence();themeTrack?.silence();washroomTrack?.silence();
    if(audioCtx){suspendRequested=true;audioCtx.suspend().catch(()=>{});}
  }
  function connectShot(source,gain,pan=null){
    const stereo=pan!=null && audioCtx.createStereoPanner?.();
    if(stereo){
      stereo.pan.value=Math.min(1,Math.max(-1,pan));
      source.connect(stereo);stereo.connect(gain);
    }else source.connect(gain);
    gain.connect(masterGain);
    function done(){source.disconnect();if(stereo)stereo.disconnect();gain.disconnect();oneShots.delete(cancel);}
    function cancel(){source.onended=null;source.stop();done();}
    oneShots.add(cancel);source.onended=done;
    return ()=>{if(oneShots.has(cancel))cancel();};
  }
  function wakeAudio() {
    if (!sound || document.hidden) return;
    try {
      if(!audioCtx){
        audioCtx=new (window.AudioContext || window.webkitAudioContext)();
        masterGain=audioCtx.createGain();masterGain.gain.value=0;masterGain.connect(audioCtx.destination);
      }
      enableOutput();
      pianoTrack ??= createMusicRoomPiano(audioCtx,$('schoolPiano'),masterGain);
      themeTrack ??= createSchoolTheme(audioCtx,$('schoolTheme'),masterGain);
      themeTrack.unlock();
      pianoTrack.unlock();
      washroomTrack ??= createWashroomAudio(audioCtx,WORLD,masterGain);
    } catch {}
  }
  function tone(hz,volume=.06,duration=.22,offset=0,type='sine',pan=null) {
    if (!sound || document.hidden || audioCtx?.state !== 'running') return;
    const now=audioCtx.currentTime+offset, oscillator=audioCtx.createOscillator(), gain=audioCtx.createGain();
    oscillator.type=type; oscillator.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(volume,now+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    const stop=connectShot(oscillator,gain,pan);oscillator.start(now);oscillator.stop(now+duration+.02);
    return stop;
  }
  function chainImpact(delay,level,pan,fall=false){
    // A dull strike, a short link rattle, then the smaller shackle bouncing.
    const parts=[tone(176,.058*level,.12,delay,'triangle',pan),
      tone(1433,.028*level,.14,delay+.013,'sine',pan),
      tone(2332,.011*level,.18,delay+.026,'sine',pan),
      tone(925,.024*level,.26,delay+.048,'triangle',pan)];
    if(fall)parts.push(tone(97,.092*level,.25,delay+.32,'triangle',pan),
      tone(782,.041*level,.22,delay+.329,'sine',pan),tone(1109,.018*level,.17,delay+.431,'sine',pan));
    return parts;
  }
  const remoteChain=[];
  function cancelChain(){
    for(const stop of remoteChain)stop?.();
    remoteChain.length=0;
  }
  function hearLatch(previous,oldEcho){
    const latch=game.eastLatch,echo=game.mystery.roll?.eastEchoAt;
    if(remoteChain.length && (oldEcho!==echo || game.eastOpen || deck || camera.floor!==1))cancelChain();
    if(!sound || document.hidden || panel==='pause' || game.phase!=='active')return;
    const spot=WORLD.spots['east'+camera.floor];
    if(!spot)return;
    const dx=spot.targetX-camera.x,dz=spot.targetZ-camera.z;
    const distance=Math.hypot(dx,dz),level=Math.max(0,1-distance/11);
    if(!level)return;
    const pan=.78*(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,distance);
    if(latch && latch!==previous && (latch.at!==previous?.at || latch.floor!==previous?.floor) &&
       game.tickAt-latch.at<420 && (latch.floor===camera.floor || game.eastOpen)){
      chainImpact(0,level,pan,game.eastOpen);
    }
    // The player at the recorder hears the response on the tape's own clock.
    // The player waiting by the stairs hears the impacts in world space.
    if(session && !deck && camera.floor===1 && echo!=null && oldEcho!==echo && WORLD.eastLatch.ready(game)){
      const age=game.tickAt-echo;
      for(const ms of WORLD.eastLatch.replyMs)if(ms>=age)remoteChain.push(...chainImpact((ms-age)/1000,level,pan));
    }
  }
  function switchClip(on) {
    if(switchClips.has(on))return switchClips.get(on);
    const rate=audioCtx.sampleRate;
    const clip=audioCtx.createBuffer(1,Math.ceil((on?.40:.055)*rate),rate);
    const samples=clip.getChannelData(0);
    let lastNoise=0;
    for(let i=0;i<samples.length;i++){
      const t=i/rate,noise=Math.random()*2-1;
      const contact=Math.exp(-t*370)+(t>=.007?.48*Math.exp(-370*(t-.007)):0);
      samples[i]=((noise-lastNoise)*.43+Math.sin(t*4260)*.24)*contact;
      lastNoise=noise;
      // The starter catches twice at mains harmonics, then falls quiet.
      if(on && t>.083){
        const strike=t<.19?t-.083:t-.19;
        const buzz=(1-Math.exp(-strike*170))*Math.exp(-strike*(t<.19?65:37));
        samples[i]+=buzz*(.33*Math.sin(t*2*Math.PI*120)+.14*Math.sin(t*2*Math.PI*360)+.11*noise);
      }
    }
    switchClips.set(on,clip);
    return clip;
  }
  function roomSwitchChange(room,previous) {
    const on=game.lights?.[room?.id];
    if(typeof previous!=='boolean' || typeof on!=='boolean' || previous===on || document.hidden || panel==='pause')return '';
    if(sound && audioCtx?.state==='running'){
      const spot=WORLD.lightSwitches[room.id];
      const range=Math.hypot(camera.x-spot.targetX,camera.z-spot.targetZ);
      const source=audioCtx.createBufferSource(), gain=audioCtx.createGain();
      source.buffer=switchClip(on);gain.gain.value=.24/(1+range*.24);
      connectShot(source,gain);source.start();
    }
    return room.name+(on?'에 불이 들어왔다.':'의 불이 꺼졌다.');
  }
  let glassBeatKey='';
  function washroomSound(t) {
    const inside=camera.floor===1 && WORLD.roomAt(1,camera.x,camera.z)?.id==='restroom';
    if(sound)washroomTrack?.update(game.washroom,session?game.tickAt:soloClock,camera,inside);
    if(!inside){nextDrip=0;heardWash=false;return;}
    if(game.washroom?.taps.some(Boolean))nextDrip=0;
    else if(!nextDrip)nextDrip=t+1700;
    else if(t>nextDrip){
      const distance=Math.hypot(camera.x-.5,camera.z-3.76);
      const level=.014/(1+distance*.31);
      tone(1040,level,.065);tone(770,level*.45,.12,.055);
      nextDrip=t+3900+Math.random()*2600;
    }
    const mystery=game.mystery||{},clock=gameTime(t);
    const beat=MYSTERY.mirrorBeat(game,clock);
    const stamp=beat?mystery.mirrorKnockAt+':'+beat.knocks+':'+beat.replies:'';
    if(heardWash && beat && glassBeatKey && stamp!==glassBeatKey && sound && !netFail){
      const range=Math.hypot(camera.x-.18,camera.z-3.76);
      const gain=.105/(1+range*.62);
      const hit=beat.replies?2350+WORLD.washroom.replyDelay-WORLD.washroom.replyLead[beat.replies-1]:
        beat.knocks?950+(beat.knocks-1)*700:-1000;
      if(beat.age-hit>=0 && beat.age-hit<220){
        if(beat.replies)tone(beat.replies===1?109:93,gain*1.5,.14,0,'triangle');
        else{tone(217,gain,.082,0,'triangle');tone(1172,gain*.35,.095,.005);}
      }
    }
    glassBeatKey=stamp;
    const knock=game.washKnockAt||0,scare=mystery.scareAt||0,answer=mystery.answerAt||0,due=mystery.responseAt||0;
    const spot=WORLD.spots.washKnock,range=Math.hypot(camera.x-spot.targetX,camera.z-spot.targetZ);
    const level=.14/(1+range*.28),fresh=at=>at>0 && clock-at>=0 && clock-at<650;
    if(heardWash){
      if(knock!==lastKnock && fresh(knock)){tone(146,level,.095,0,'triangle');tone(234,level*.45,.13,.015);}
      if(scare!==lastScare && fresh(scare)){
        tone(81,level*1.8,.25,0,'sawtooth');tone(399,level*.60,.16,.025,'triangle');
        // A failed knock already returned a clue. Keep it on screen over the impact sound.
        if(scare!==knock || !$('toast').textContent)toast('문짝이 세게 흔들렸다. 안쪽의 대답이 뚝 끊겼다.');
      }
      if(answer!==lastAnswer && fresh(answer)){
        tone(1140,level*.50,.11);tone(735,level*.35,.14,.07);
        toast('두 번째 대답 뒤, 문 아래로 쇠붙이가 미끄러져 나왔다.');
      }
    }
    if(due!==waitingFor){waitingFor=due;replyBeat=0;}
    while(due && replyBeat<2){
      const at=due-WORLD.washroom.replyLead[replyBeat];
      if(clock<at)break;
      replyBeat++;
      if(heardWash && clock-at<360){
        tone(replyBeat===1?112:96,level*.83,.15,0,'triangle');
        toast(replyBeat===1?'똑. 문 안쪽에서 작은 손이 눌렸다.':'똑. 아직 쇠붙이 소리가 안 났다.');
      }
    }
    lastKnock=knock;lastScare=scare;lastAnswer=answer;heardWash=true;
  }
  let lastBellCue='',lastTread='',rubberStep;
  function wetFootstep(clock){
    if(!audioCtx?.createBufferSource || audioCtx.state!=='running')return;
    const late=game.day===2;
    const pace=late && RULES.followingPace(game,seat,clock);
    if(pace){
      const cue='pace:'+pace.floor+':'+pace.step;
      if(lastTread!==cue){
        lastTread=cue;
        soundTread(pace.dx,pace.dz,pace.step,.6);
      }
      return;
    }
    const trail=late?RULES.followingSteps(game,camera.floor,clock):RULES.dismissalTrail(game,camera.floor,clock);
    if(!trail || trail.stoppedAt!=null)return;
    const cue=(late?trail.at:game.bell.ringAt)+':'+camera.floor+':'+trail.count;
    if(lastTread===cue)return;
    lastTread=cue;
    const dx=trail.x+trail.side*(13-trail.count)*.53-camera.x;
    const dz=trail.z+trail.side*(trail.count%2?.096:-.096)-camera.z;
    if(trail.beat-(trail.count-1)>(late?.52:.32))return;
    soundTread(dx,dz,trail.count);
  }
  function soundTread(dx,dz,count,level=1){
    const range=Math.hypot(dx,dz);
    if(range>10)return;
    if(!rubberStep){
      const rate=audioCtx.sampleRate;
      rubberStep=audioCtx.createBuffer(1,Math.ceil(.24*rate),rate);
      const samples=rubberStep.getChannelData(0);
      let soft=0,grain=0;
      for(let i=0;i<samples.length;i++){
        const t=i/rate,noise=Math.random()*2-1;
        soft+=.034*(noise-soft);grain+=.34*(noise-grain);
        const heel=Math.min(1,t*200)*Math.exp(-36*t);
        const toe=Math.max(0,Math.min(1,(t-.081)*230))*Math.exp(-25*(t-.081));
        samples[i]=soft*(heel*3.6+toe*1.9)+grain*toe*.38;
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=rubberStep;source.playbackRate.value=count%2?.94:1.06;
    gain.gain.value=level*.49/(1+range*.62);
    const pan=(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,range);
    connectShot(source,gain,.87*pan);source.start();
  }
  let lastLockerCue='', latchClip;
  let ventBreath,breathAt=null,stopBreath;
  function breathSound(clock){
    const e=game?.lockup;
    if(!sound || document.hidden || !game || game.phase!=='active' || panel==='pause' || readingSolo() ||
       !e || e.id!==seat || !own()?.trapped || e.drivenAt!=null || !Number.isFinite(e.firstKnockAt)){
      stopBreath?.();stopBreath=null;return;
    }
    // A single filtered exhale as the face reaches the vent. A late
    // reconnect must not play it over the closing latch.
    const age=clock-e.firstKnockAt;
    if(breathAt===e.firstKnockAt || age<2010 || age>2350 || audioCtx?.state!=='running' ||
       !audioCtx.createBufferSource)return;
    breathAt=e.firstKnockAt;
    if(!ventBreath){
      const rate=audioCtx.sampleRate;
      ventBreath=audioCtx.createBuffer(1,Math.ceil(.98*rate),rate);
      const out=ventBreath.getChannelData(0);
      let rumble=0,hiss=0,wind=0;
      for(let i=0;i<out.length;i++){
        const t=i/rate,air=Math.random()*2-1;
        rumble+=.036*(air-rumble);hiss+=(.24-.16*t)*(air-hiss);
        wind+=.0019*(air-wind);
        const attack=Math.min(1,t*15),end=Math.min(1,(out.length-i)/(.32*rate));
        const pressure=.69+.25*Math.sin(t*12)+Math.min(.22,Math.abs(wind)*6);
        out[i]=(hiss-.7*rumble)*attack*end*end*pressure;
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=ventBreath;gain.gain.value=.26;
    stopBreath=connectShot(source,gain,-.1);source.start();
  }
  function lockerSound(clock){
    const event=game.lockup;
    if(!event){lastLockerCue='';return;}
    const opening=event.freedAt!=null,knock=!opening && event.knockAt!=null;
    const at=event.freedAt??event.knockAt??event.caughtAt;
    if(at==null || !audioCtx?.createBufferSource || audioCtx.state!=='running')return;
    const cue=event.id+':'+at+':'+(opening?'open':knock?'knock':'close');
    if(lastLockerCue===cue || clock<at)return;
    lastLockerCue=cue;
    const dx=WORLD.lockup.x-camera.x,dz=WORLD.lockup.z-camera.z;
    const range=Math.hypot(dx,dz),inside=own().trapped;
    if(clock-at>450 || camera.floor!==WORLD.lockup.floor || range>17)return;
    if(!latchClip){
      const rate=audioCtx.sampleRate;
      latchClip=audioCtx.createBuffer(1,Math.ceil(.38*rate),rate);
      const samples=latchClip.getChannelData(0);
      let soft=0;
      for(let i=0;i<samples.length;i++){
        const t=i/rate,noise=Math.random()*2-1;
        soft+=.15*(noise-soft);
        const thump=soft*2.6*Math.exp(-49*t);
        const tin=(Math.sin(947*t)+.32*Math.sin(2439*t)+.21*Math.sin(3905*t))*Math.exp(-17*t);
        const bolt=t>.052?noise*.42*Math.exp(-79*(t-.052)):0;
        samples[i]=(thump+.38*tin+bolt)*Math.min(1,t*1200);
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=latchClip;source.playbackRate.value=opening?1.57:knock?1:.72;
    gain.gain.value=(knock?.53:.63)/(1+range*.24);
    const pan=(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,range);
    connectShot(source,gain,inside?0:.89*pan);source.start();
  }
  function bellSound(phase,clock){
    const b=game.bell;
    const strike=Math.floor((clock-b.ringAt)/2500);
    const cue=b.ringAt+':'+(phase==='warning'?'warning':strike);
    if(lastBellCue===cue)return;
    lastBellCue=cue;
    if(phase==='warning'){
      tone(81,.036,.09,0,'sawtooth');tone(73,.022,.17,.16,'sawtooth');
      tone(119,.016,1.34,.2,'triangle');
      return;
    }
    // Four strikes of one metal bell. Skip stale attacks after reconnecting.
    if((clock-b.ringAt)%2500>600)return;
    tone(162,.028,.08,0,'triangle');
    tone(428,.039,2.27);tone(433,.024,2.04);tone(1001,.017,1.48);tone(1708,.009,.71);
  }
  let cabinetTime=null,cabinetBeat=-1;
  function cabinetSound(now){
    const at=game.mystery?.cabinetAt;
    if(!Number.isFinite(at)||game.day!==1||game.items.heart)return;
    const age=now-at;
    if(age<0||age>4800)return;
    if(cabinetTime!==at){cabinetTime=at;cabinetBeat=-1;}
    // Cross each event just once. Do not replay older beats on reconnect.
    const due=[154,490,1370,1534,1754,3214,3434];
    while(cabinetBeat+1<due.length && age>=due[cabinetBeat+1]){
      const i=++cabinetBeat;
      if(age-due[i]>170 || WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='infirmary')continue;
      const spot=WORLD.spots.heartCabinet;
      const level=.075/Math.max(1,Math.hypot(camera.x-spot.targetX,camera.z-spot.targetZ)*.68);
      if(i<3){
        tone(i===2?172:385,level*.57,.08,0,'triangle');tone(i===2?724:1250,level*.23,.05,.008);
      }else{
        const amp=i%2?level:level*.65;
        tone(74,amp,.19);tone(106,amp*.42,.105,0,'triangle');
      }
    }
  }
  let shellClip,lastModelFrame=0;
  function modelStep(t){
    const m=game.science,at=m.stepAt??null,prev=modelCell,gap=t-lastModelFrame;
    // Consume the event even outside the room or while muted. On resume
    // the first snapshot is a baseline, never a backlog of footsteps.
    modelCell=at;lastModelFrame=t;
    if(!at || at===prev || prev==='' || gap>1300 || game.day!==1 || !m.due || m.sealed ||
       !sound || document.hidden || panel==='pause' || readingSolo() || netFail ||
       audioCtx?.state!=='running' || !audioCtx.createBufferSource ||
       WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='science')return;
    const clock=gameTime(t);
    if(clock<at || clock-at>300)return;
    if(!shellClip){
      const rate=audioCtx.sampleRate;
      shellClip=audioCtx.createBuffer(1,Math.ceil(.18*rate),rate);
      const samples=shellClip.getChannelData(0);
      // One hollow plastic impact, followed by a lighter joint rattle.
      for(const [delay,level,pitch] of [[0,1,1],[.034,.46,1.27],[.059,.2,.92]]){
        for(let i=Math.ceil(delay*rate);i<samples.length;i++){
          const u=i/rate-delay,w=u*pitch*2*Math.PI;
          samples[i]+=level*((Math.random()-.5)*Math.exp(-370*u)+
            .28*Math.sin(w*327)*Math.exp(-49*u)+.21*Math.sin(w*874)*Math.exp(-83*u)+
            .12*Math.sin(w*1832)*Math.exp(-121*u));
        }
      }
    }
    const dx=m.x-camera.x,dz=m.z-camera.z,d=Math.hypot(dx,dz);
    const threat=Math.min(1,Math.max(0,1-(m.due-clock)/4000))*Math.max(0,1-d/4);
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=shellClip;source.playbackRate.value=1-.19*threat;
    gain.gain.value=(.31+.28*threat)/(1+.54*d);
    connectShot(source,gain,.9*(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(.5,d));
    source.start();
  }
  const windowKnock='톡, 톡. 등 뒤에서 복도 쪽 유리창을 두드린다.';
  let heardPane=null;
  function paneSound(t){
    const at=game.mystery.paneAt;
    if(at==null || game.day!==1){heardPane=null;return;}
    if(heardPane===at)return;
    if($('toast').textContent===windowKnock){clearTimeout(toastTimer);$('toast').textContent='';}
    const age=gameTime(t)-at;
    if(age<940)return;
    heardPane=at;
    if(age>1160 || panel || WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='class1a')return;
    tone(113,.076,.23,0,'triangle');tone(474,.041,.078);tone(917,.021,.096,.009);
  }
  let chalkNoise,eraserNoise,lastRub=-Infinity;
  function boardSound(now){
    if(!sound || document.hidden || game.day!==2 || camera.floor!==2 || game.mystery.chalkAt==null || panel || netFail ||
       audioCtx?.state!=='running' || !audioCtx.createBufferSource ||
       WORLD.roomAt(2,camera.x,camera.z)?.id!=='music')return;
    const {age,contact}=boardClock(game.mystery,now),felt=contact==='felt';
    if(!contact || (now>=lastRub && now-lastRub<(felt?154:102)))return;
    lastRub=now;
    // Short, high-passed grains of chalk. The eraser uses the softer
    // low-frequency component of the same rubbing noise.
    if(!chalkNoise){
      const rate=audioCtx.sampleRate;
      chalkNoise=audioCtx.createBuffer(1,Math.ceil(.094*rate),rate);
      eraserNoise=audioCtx.createBuffer(1,Math.ceil(.17*rate),rate);
      const dry=chalkNoise.getChannelData(0),soft=eraserNoise.getChannelData(0);
      let low=0,fast=0;
      for(let i=0;i<soft.length;i++){
        const n=Math.random()-.5;
        low+=.089*(n-low);fast+=.55*(n-fast);
        soft[i]=low*Math.sin(Math.PI*i/soft.length);
        if(i<dry.length)dry[i]=(fast-low)*Math.sin(Math.PI*i/dry.length);
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=felt?eraserNoise:chalkNoise;
    source.playbackRate.value=.91+.17*Math.sin(age*.025);
    const dx=WORLD.spots.chalkCode.targetX-camera.x,dz=WORLD.spots.chalkCode.targetZ-camera.z;
    gain.gain.value=(felt?.41:.138)*(.83+.17*Math.sin(age*.019))/(1+.44*Math.hypot(dx,dz));
    connectShot(source,gain,(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))*.49);
    source.start();
  }
  function ambient(t) {
    if(stopBreath || game?.lockup?.firstKnockAt!=null)breathSound(game?gameTime(t):0);
    if(shroud)return;
    if (!game || game.phase!=='active') {themeTrack?.silence();pianoTrack?.leave();return;}
    modelStep(t);paneSound(t);
    if(panel!=='pause' && !readingSolo() && !document.hidden)washroomSound(t);
    if (!sound || panel==='pause' || readingSolo() || document.hidden) {themeTrack?.silence();pianoTrack?.silence();return;}
    boardSound(gameTime(t));
    const height=(camera.floor-1)*WORLD.floorHeight+WORLD.relativeHeight(camera.floor,camera.x,camera.z);
    const transmission=Math.min(1,Math.max(0,height/WORLD.floorHeight));
    const dx=WORLD.spots.piano.targetX-camera.x,dz=WORLD.spots.piano.targetZ-camera.z;
    const distance=Math.hypot(dx,dz);
    const clock=session?game.tickAt:soloClock,phase=RULES.bellPhase(game,clock);
    lockerSound(clock);
    if(game.day===2 && game.afterSteps && !own().trapped)wetFootstep(clock);
    if(game.mystery?.cabinetAt!=null)cabinetSound(gameTime(t));
    if(phase==='warning'||phase==='ring'){
      themeTrack?.silence();bellSound(phase,clock);
      if(phase==='ring')wetFootstep(clock);
    }else themeTrack?.update(game.day,game.music,distance,transmission,Boolean(game.book));
    if(game.day!==2 || transmission<=0 || (!game.book && !game.music.startedAt) || game.music.sealed){pianoTrack?.leave();return;}
    if (!pianoTrack || audioCtx.state!=='running') return;
    const inside=WORLD.roomAt(2,camera.x,camera.z)?.id==='music';
    const direction=(-dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/Math.max(1,distance);
    pianoTrack.update(game.music,session ? game.tickAt : soloClock,t,inside,distance,.68*direction,transmission);
  }
  function setPanel(name) {
    // An automatic lookup may finish inside the lobby. Closing it, choosing
    // solo or looking at the map must never pull the player into a late room.
    if(name!=='party')reconnecting=null;
    if(panel==='journal')clearGlassPage();
    invalidateScene();
    if(threadCues.length)stopThreadSound();
    if(remoteChain.length && ['home','pause','end','shroud','departure'].includes(name))cancelChain();
    if(name!=='shroud')shroud=null;
    if(panel==='pause' || name==='pause' || readingSolo() || readingSolo(name))lastTime=0;
    keys.clear();resetPad();drag=null; panel=name;
    if(name!=='inspect')study=null;
    if(mixer){
      pending=pending.filter(a=>!a.startsWith('pa:'));
      mixer=null;
    }
    if(deck){stopTape();deck=null;}
    if(tagStudy){
      pending=pending.filter(a=>!a.startsWith('tag:'));
      tagStudy=null;
    }
    if(name!=='piano')instrument=null;
    if(name!=='roll')calling=null;
    if(wiping && name!=='glass'){
      pending=pending.filter(a=>!a.startsWith('wipe:'));
      wiping=null;
    }
    const cinematic=!!departure||!!shroud;
    if(name==='pause'||name==='home'||name==='end'||cinematic||readingSolo()){pianoTrack?.silence();themeTrack?.silence();washroomTrack?.silence();heardWash=false;}
    if(name && document.pointerLockElement === canvas) document.exitPointerLock();
    $('home').hidden = name!=='home'; $('hud').hidden = !game || name==='home' || cinematic;
    $('pause').hidden = !game || cinematic; $('overlay').hidden = !name || name==='home';
    $('hud').inert=!$('overlay').hidden;
    $('readingBell').hidden=true;
    if(!$('overlay').hidden){dlg.className='';dlg.focus({preventScroll:true});}
  }
  function modal(name,title,body,cls='',actions='') {
    setPanel(name);dlg.className=cls;
    dlg.innerHTML='<div class="dialogHead"><h2 id="modalTitle">'+escapeHtml(title)+'</h2>'+actions+'<button class="close" aria-label="닫기" data-do="close">×</button></div><div class="dialogBody">'+body+'</div>';
    dlg.setAttribute('aria-labelledby','modalTitle');
  }
  function lockMouse() {
    if (!matchMedia('(pointer:fine)').matches || !isPlaying()) return;
    try {const req=canvas.requestPointerLock?.();req?.catch(()=>{});} catch {}
  }
  function closePanel(lock=true) {
    if(panel==='end'){home();return;}
    if(panel==='party' && game?.phase==='waiting'){home();return;}
    if(!game){setPanel('home');return;}
    if(game.phase==='won'||game.phase==='lost'){ending();return;}
    const tapBack=panel==='inspect' && inspected==='deskMemo' && game.day===1 &&
      game.mystery.deskRead && game.mystery.paneAt==null;
    setPanel('');canvas.focus({preventScroll:true});if(lock)lockMouse();
    if(tapBack){
      toast(windowKnock);
      for(const delay of [0,.295]){
        tone(273,.043,.115,delay,'triangle');tone(841,.016,.066,delay+.005);
      }
    }
    hud(true);
  }
  // Use game time as the save epoch. A piano or bell never advances offline.
  const slot='old-school-solo-v1';
  let previousSave=null,lastSaveAt=0,saveStatus='',replaceTarget=null;
  function readSlot(){
    try{
      const raw=localStorage.getItem(slot);
      if(!raw)return null;
      const s=JSON.parse(raw),p=s.players.p1,m=s.music,w=s.washroom;
      if(s.mode!=='solo'||s.phase!=='active'||s.practice||![1,2].includes(s.day)
        ||s.players.p2||p.id!=='p1'||![1,2].includes(p.floor)
        ||![s.tickAt,p.x,p.z,p.pitch,p.yaw,p.warp,p.movedAt,s.science.x,s.science.z].every(Number.isFinite)
        ||!s.items||!s.lights||!Array.isArray(s.log)||!Array.isArray(s.mystery.chalkNotes)
        ||!['taps','plugs','waterAt','volumes','stalls','stallUntil'].every(key=>Array.isArray(w[key])&&w[key].length===2)
        ||!WORLD.canStand(p.floor,p.x,p.z,.23,w,s.tickAt,s.science)
        ||!(s.book==='p1'||s.book===null&&s.bookDrop&&WORLD.roomAt(s.bookDrop.floor,s.bookDrop.x,s.bookDrop.z))
        ||!WORLD.spots[s.mystery.ragSpot])return null;
      // Never resume inside a partial encounter that cannot be advanced.
      if(s.bell&&(!s.bell.feet||!Number.isFinite(s.bell.endAt)||!Number.isFinite(s.bell.ringAt)))return null;
      const fit=s.mystery.sealFit;
      if(fit!=null && (s.day!==2 || !s.mystery.sealLeft || !s.mystery.sealRight || m.sealed ||
        !Number.isInteger(fit.dy) || Math.abs(fit.dy)>3 || typeof fit.turned!=='boolean' ||
        (!fit.turned && !fit.dy) || !Number.isSafeInteger(fit.revision) || fit.revision<0))return null;
      if(m.pattern.length!==(s.day===1?0:3)||!m.pattern.every(n=>RULES.pitches.includes(n))
        ||!Number.isInteger(m.round)||m.round<0||m.round>4
        ||m.startedAt&&!m.sealed&&(!m.round||!Number.isFinite(m.due)||!m.due
          ||!['musicDoor','musicRearDoor'].includes(m.door)||m.progress<3&&!m.shadow))return null;
      if(!s.mystery.roll)s.mystery.roll=MYSTERY.newRoll();
      const r=s.mystery.roll;
      if(!/^[가-힣]{3}$/.test(r.pupil)||!Array.isArray(r.letters)||r.letters.length!==3||
        !r.letters.every((v,i)=>v===''||v===r.pupil[i]))return null;
      RULES.context(s,p.id);RULES.journalPages(s,p.id);
      return {raw,s};
    }catch{return null;}
  }
  function showSlot(){
    const saved=readSlot()?.s;
    $('continueSolo').hidden=!saved;
    setText($('solo'),saved?'새로 시작':'혼자 탐사');
    if(saved){
      const p=saved.players.p1;
      setText($('savePlace'),saved.day+'일차 · '+WORLD.roomAt(p.floor,p.x,p.z).name);
    }
  }
  function checkpoint(force=false){
    if(session||!game||game.mode!=='solo'||game.practice)return;
    if(!force && soloClock-lastSaveAt<6000)return;
    lastSaveAt=soloClock;
    try{
      if(localStorage.getItem(slot)!==previousSave){
        saveStatus='다른 탭에서 저장한 기록을 보호하려고 자동 저장을 멈췄습니다.';return;
      }
      if(game.phase==='won'){
        localStorage.removeItem(slot);previousSave=null;return;
      }
      if(game.phase!=='active')return;
      const raw=JSON.stringify(game);
      if(previousSave!==raw)localStorage.setItem(slot,raw);
      previousSave=raw;saveStatus='이 브라우저에 진행 상황을 저장했습니다.';
    }catch{saveStatus='브라우저에서 저장할 수 없습니다. 창을 닫으면 진행 상황이 사라집니다.';}
  }
  function flushSolo(){
    if(session||game?.mode!=='solo'||game.practice||game.phase!=='active')return;
    // A light toggle, turn or step can fall between 100 ms simulation updates.
    command();
    checkpoint(true);
  }
  function continueSolo(){
    const record=readSlot();
    if(!record){showSlot();toast('저장된 탐사를 열 수 없습니다.');return;}
    home();wakeAudio();previousSave=record.raw;game=record.s;
    soloClock=lastSaveAt=game.tickAt;lastTime=0;
    copyPose(own());setPanel('');lockMouse();hud(true);
    toast(own().trapped?captureHint():game.day+'일차 · 수첩을 덮었던 자리로 돌아왔다.');
  }
  function home() {
    departure=null;
    if(session){
      post('leave',{...session}).catch(()=>{});
      forgetRoom();
    }
    generation++;session=null;syncing=false;pending=[];retryPacket=null;seq=0;peerAway=false;netFail=0;game=null;seat='p1';camera={...WORLD.title};pianoTrack?.leave();
    clearTimeout(dayTimer);$('dayNotice').hidden=true;themeTrack?.reset();modelCell='';nextDrip=0;
    setPanel('home');$('toast').textContent='';sceneSize();showSlot();
  }
  function copyPose(p) {
    for(const k of ['x','z','yaw','pitch','floor','lamp','warp']) if(p[k]!==undefined) camera[k]=p[k];
    camera.pitch ??= 0;camera.lamp ??= true;camera.eyeHeight=1.59;
    if(p.trapped){camera.yaw=0;camera.pitch=.035;}
  }
  function lockupCamera(){
    // Only the view enters the cabinet. The authoritative pose stays on walkable ground.
    const cell=WORLD.lockup;
    // Let a slight upward glance clear a louvre instead of permanently hiding the other face.
    const peek=Math.max(-.028,Math.min(.036,(camera.pitch-.035)*.34));
    const portrait=Math.max(0,Math.min(1,(innerHeight/innerWidth-1.35)*1.32));
    const lean=portrait*Math.min(1,Math.max(0,(-camera.pitch-.23)*3.7));
    return {...camera,locked:true,x:cell.x,z:cell.z-cell.depth-.081*lean,floor:cell.floor,eyeHeight:cell.eye+peek};
  }
  function showDay(){
    clearTimeout(dayTimer);
    const notice=$('dayNotice');
    $('dayLead').textContent=game.day===1?'구교사 야간 탐사':'첫 번째 봉인 완료';
    $('dayTitle').textContent=game.day+'일차';
    notice.hidden=false;
    dayTimer=setTimeout(()=>{notice.hidden=true;},3600);
  }
  function enterSecondDay(liveSeal){
    pending=[];modelCell='';lastPeers={};heardWash=false;
    washroomTrack?.silence();
    copyPose(own());
    clearTimeout(toastTimer);$('toast').textContent='';
    if(game.phase!=='active'){ending();return;}
    // The new day is already saved. Keep syncing the entrance pose while the
    // renderer briefly looks back at the covered model in the science room.
    if(liveSeal && game.day===2 && game.science.sealed && !game.practice && panel!=='pause' &&
        !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      shroud={elapsed:0,last:null};
      clearTimeout(dayTimer);$('dayNotice').hidden=true;
      setPanel('shroud');dlg.className='departure shroud';
      dlg.innerHTML='<span id="modalTitle">과학실 봉인</span><p id="shroudCaption" role="status">흰 천 아래에서 심장이 마지막으로 뛰었다.</p><button data-do="skipShroud" aria-keyshortcuts="Space E Escape">건너뛰기 <span aria-hidden="true">›</span></button>';
      dlg.setAttribute('aria-labelledby','modalTitle');
      return;
    }
    showSecondDay();
  }
  function showSecondDay(){
    if(panel==='pause')pause();else setPanel('');
    showDay();
    hud(true);
  }
  function startSolo(practice=false) {
    home();wakeAudio();soloClock=Date.now();
    game=practice?RULES.createMusicPractice(soloClock):RULES.create('solo',soloClock);
    lastTime=0;lastSaveAt=soloClock;
    if(!practice){
      try{previousSave=localStorage.getItem(slot);}catch{previousSave=null;}
      checkpoint(true);
    }
    copyPose(own());setPanel('');lockMouse();hud(true);
    if(!practice)showDay();
    const touch=matchMedia('(pointer:coarse)').matches;
    toast(practice?(touch?'수첩을 읽고 문고리에 시선을 맞춰 조사하세요.':'N으로 수첩을 읽으세요. 문고리를 바라보고 E를 누르면 의식이 시작됩니다.'):
      touch?'왼손으로 방향키를 밀고 오른손으로 화면을 돌려 보세요.':'WASD 이동 · 마우스로 둘러보기 · 시선을 맞추고 E로 조사');
  }
  function ending() {
    if(panel==='end'||departure)return;
    // Victory is already authoritative and the solo slot is cleared. Only
    // the local camera is on a separate clock, including on a late co-op join.
    if(game.phase==='won' && !game.practice){
      departure={elapsed:0,last:null};
      clearTimeout(toastTimer);$('toast').textContent='';
      clearTimeout(dayTimer);$('dayNotice').hidden=true;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        setPanel('departure');dlg.className='departure';
        dlg.innerHTML='<span id="modalTitle">구교사를 나서는 길</span><button data-do="skipDeparture" aria-keyshortcuts="Space E Escape">건너뛰기 <span aria-hidden="true">›</span></button>';
        dlg.setAttribute('aria-labelledby','modalTitle');
        return;
      }
    }
    showConclusion();
  }
  function showConclusion(){
    if(departure){departure.elapsed=departureDuration;departure.last=null;}
    const won=game.phase==='won';
    const returned=game.mystery.roll?.released;
    const title=won?(game.practice?'음악실 봉인 연습 완료':returned?'마지막 출석 · 13번':'둘째 밤, 현관문이 열렸다'):'복도에 발소리가 멎었다';
    const outcome=game.practice?'피아노 뚜껑에 부적이 붙고 마지막 울림이 멎었습니다.':returned?
      '젖은 실내화 자국이 한발 먼저 운동장으로 향했다. 교문 앞에서 아이가 인사를 했다. 「내일 또 봐.」 다음 날, 13번의 결석 표시가 지워져 있었다.':
      '운동장 쪽에서 다가오던 발자국이 딱 열세 걸음 만에 발끝에서 멎었다. 수첩 맨 뒷장에 작은 글씨가 번졌다. 「1-B 창가, 내 출석은 누가 불러 줘?」';
    modal('end',title,'<p>'+(won?outcome:'구조할 동료가 남아 있지 않습니다. 새 탐사를 시작할 수 있습니다.')+'</p><div class="row"><button class="primary" data-do="home">제목 화면으로</button></div>',departure?'departureEnd':'');
    tone(won?392:98,.07,.8);
  }
  const roomSlot='old-school-session';
  function savedRoom(){
    if(location.protocol==='file:' || document.documentElement?.dataset?.solo!==undefined)return null;
    try{
      const seat=JSON.parse(sessionStorage.getItem(roomSlot));
      if(seat && ['p1','p2'].includes(seat.seat) && typeof seat.token==='string' && seat.token &&
         typeof seat.code==='string' && seat.code)return seat;
    }catch{}
    return null;
  }
  function forgetRoom(){
    try{sessionStorage.removeItem(roomSlot);}catch{}
  }
  const closedRoom=e=>[403,404,410].includes(e.status);
  function party(error='',retry=false) {
    clearTimeout(toastTimer);$('toast').textContent='';
    const localFile=location.protocol==='file:';
    if(session && game?.phase==='waiting') {
      modal('party','동료 기다리는 중','<p>같은 서버에 접속한 친구에게 이 방 코드를 알려주세요.</p><strong class="roomCode">'+escapeHtml(session.code)+'</strong><div class="row"><button data-do="copy">코드 복사</button><button data-do="home">나가기</button></div>');return;
    }
    const errorText=error?'<p class="errorText" role="alert">'+escapeHtml(error)+'</p>':'';
    const saved=reconnecting||savedRoom();
    const previous=saved?'<section class="previousRoom"><div>이전 방 <b>'+escapeHtml(saved.code)+'</b></div>'+
      '<button type="button" class="primary" data-do="reconnect"'+(reconnecting?' disabled>연결 중…':'>다시 연결')+'</button>'+
      (retry?errorText:'')+'</section>':'';
    const body=localFile?'<p>2인 협동은 서버 주소에서 열 수 있어요. 제공된 서버 ZIP을 풀고 <code>node server.cjs</code>를 실행한 뒤 표시된 주소로 접속하세요.</p><button class="primary" data-do="solo">혼자 탐사</button>':
      '<p>한 사람이 방을 만들고 친구가 같은 주소에서 코드로 참가합니다.</p>'+
      '<button data-do="create" class="'+(saved?'secondary':'primary')+'">방 만들기</button><hr class="divider">'+
      '<label for="code">친구의 방 코드</label><form id="joinForm" class="row"><input id="code" required maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>참가</button></form>';
    modal('party','2인 협동',previous+body+(retry&&saved?'':errorText));
    if(reconnecting)dlg.querySelectorAll('form button,input,[data-do="create"]').forEach(b=>b.disabled=true);
  }
  async function post(path,body) {
    const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(9000)});
    const data=await response.json().catch(()=>({error:'게임 서버 주소에서 다시 열어주세요.'}));
    if(!response.ok || data.error){const error=new Error(data.error||'서버 연결에 실패했습니다.');error.status=response.status;throw error;}return data;
  }
  async function enterRoom(join) {
    if(pendingLookup||reconnecting)return;
    const epoch=generation,code=($('code')?.value||'').trim().toUpperCase();
    // The seat is already occupied. Joining it again would give a full-room error.
    if(join && code && savedRoom()?.code.toUpperCase()===code)return resumeRoom();
    pendingLookup=true;
    dlg.querySelectorAll('form button,[data-do="create"],[data-do="reconnect"]').forEach(b=>b.disabled=true);
    try{
      wakeAudio();const result=await post(join?'join':'create',join?{code}:{});
      if(epoch!==generation||panel!=='party')return;
      session={code:result.code,token:result.token};seat=result.id;game=result.state;peerAway=Boolean(result.peerAway);copyPose(own());
      try{sessionStorage.setItem(roomSlot,JSON.stringify({...session,seat}));}catch{}
      if(game.phase==='waiting')party();else{setPanel('');hud(true);showDay();toast('동료와 연결되었습니다. 화면을 클릭해 탐사를 시작하세요.');}
    }catch(e){if(epoch===generation&&panel==='party')party(e.message);}
    finally{pendingLookup=false;}
  }
  let netFail=0;
  let clockTick=null,clockSample=0;
  function gameTime(t){
    if(!session)return soloClock;
    if(clockTick!==game.tickAt){clockTick=game.tickAt;clockSample=t;}
    return clockTick+Math.max(0,Math.min(t-clockSample,250));
  }
  function inputPacket(){
    const packet={...session,pose:pose(),action:'',seq:++seq};
    // E may have been pressed while the previous poll was in flight. Keep
    // sending the live pose, but never redirect the press to a new object.
    while(pending.length){
      const input=pending.shift();
      if(!input.startsWith('use:')){packet.action=input;break;}
      const target=input.slice(4);
      if(RULES.context(game,seat,packet.pose).target!==target)continue;
      packet.action='use';packet.target=target;break;
    }
    if(calling && !calling.outcome)packet.pose.rollMarks=calling.spoken.length;
    return packet;
  }
  async function sync() {
    if(!session||syncing)return;
    const epoch=generation;syncing=true;
    const packet=retryPacket||inputPacket();
    retryPacket=packet;
    try{
      const result=await post('sync',packet);if(epoch!==generation)return;
      retryPacket=null;peerAway=Boolean(result.peerAway);
      const previous=game,wasTrapped=own().trapped,wasConnected=netFail===0;
      game=result.state;netFail=0;
      const teleported=result.teleport||own().warp!==camera.warp;
      const continuous=wasConnected && game.tickAt-previous.tickAt<2000;
      if(teleported){copyPose(own());pending=[];}
      if(teleported || !continuous){washroomTrack?.silence();heardWash=false;cancelChain();}
      if(previous.day!==game.day){
        enterSecondDay(previous.day===1 && previous.phase==='active' && continuous);
        return;
      }
      let lightNotice='';
      if(previous.phase==='active' && game.phase==='active' && !teleported && continuous){
        const room=WORLD.roomAt(camera.floor,camera.x,camera.z);
        lightNotice=roomSwitchChange(room,previous.lights?.[room?.id]);
        hearLatch(previous.eastLatch,previous.mystery.roll?.eastEchoAt);
      }
      if(previous.phase==='waiting' && game.phase==='active'){setPanel('');showDay();toast('동료가 도착했습니다. 화면을 클릭해 탐사를 시작하세요.');}
      if(wasTrapped!==own().trapped){setPanel('');toast(own().trapped?captureHint():releaseHint());}
      else if(wiping)refreshGlass(packet.action);
      else if(calling)refreshCall(packet.action,teleported);
      else if(mixer)refreshMixer(packet.action,teleported);
      else if(panel==='piano' && previous.mystery.pa?.usedAt==null && game.mystery.pa?.usedAt!=null)fuseClick();
      else if(result.examined && !panel)inspect(result);
      else if(panel==='inspect' && inspected==='looseThread' && (teleported || !MYSTERY.threadVisible(game,own())))closePanel(false);
      else if((deck||tagStudy||panel==='inspect' && ['rollBook','hallClock'].includes(inspected)) && teleported)closePanel(false);
      else if(panel==='inspect' && inspected==='hallClock' && !camera.lamp && !game.lights.entrance)closePanel(false);
      else if(deck && packet.action.startsWith('tape:'))refreshTape(result.notice);
      else if(result.notice && !(packet.action.startsWith('slip:') && panel && result.notice.startsWith('배치도')) &&
        !packet.action.startsWith('align:') && !(study?.fitting && packet.action.startsWith('fit:')) &&
        !(panel==='sealing' && packet.action.startsWith('seal:') && !game.music.sealed))toast(result.notice);
      else if(game.lastEvent!==previous.lastEvent && game.log[0])toast(game.log[0]);
      else if(lightNotice)toast(lightNotice);
      if((panel==='piano'||panel==='sealing') && (game.music.sealed || !game.music.startedAt || teleported))closePanel(false);
      if(panel==='piano')pianoStatus();
      if(deck)refreshTape();
      if(tagStudy)refreshTag();
      if(panel==='inspect' && study?.fitting){
        if(teleported && !game.science.installed)closePanel(false);
        else updateFit(packet.action.startsWith('fit:')?result:null);
      }else if(panel==='inspect' && study && inspected.startsWith('seal')){
        refreshScraps(packet.action.startsWith('align:'));
      }else if(panel==='inspect' && study){
        const item=inspected==='stallKey'?MYSTERY.keyRecord(game):
          inspected==='wetTrace'?MYSTERY.traceRecord(game):
          inspected==='loanCard' && game.mystery.cabinetOpen && game.items.heart?MYSTERY.loanCard(game):
          inspected==='rollShoes' && !game.mystery.roll.released?MYSTERY.shoeRecord(game):
          MYSTERY.evidence(game,seat).find(f=>f.key===inspected);
        if(!item)journal();
        else if(inspected==='rollShoes')updateSoles();
        else if(inspected==='stallKey')keyText(item);
        else if(inspected==='wetTrace')traceText(item);
        else if(inspected==='heart')heartText();
        else {
          if(inspected==='loanCard')setText($('itemNote'),item.note);
          setText($('itemLead'),item.lead);
        }
      }
      if(panel==='journal')journalText();
      if(panel==='map' || panel==='inspect' && inspected==='loanCard')refreshSlips();
      if(panel==='map')refreshPlanLatch();
      if(!panel && !teleported && previous.day===1 && !previous.items.heart && game.items.heart && !result.examined)
        toast('동료가 심장을 찾았다. 배치도(M)에 공구 쪽지 두 장이 끼워졌다.');
      if(game.phase==='won'||game.phase==='lost')ending();hud(true);
    }catch(e){if(epoch===generation && closedRoom(e)){home();party('방이 닫혔습니다. 새 방에서 다시 만날 수 있습니다.');}
      else if(epoch===generation && (!netFail++||packet.action))toast(e.message||'서버 응답을 기다리고 있습니다.');}
    finally{
      if(epoch===generation){
        syncing=false;
        // Send a queued press promptly. Failed packets retain their exact
        // sequence, pose and target for the next ordinary retry.
        if(!retryPacket && game?.phase==='active' && pending[0]?.startsWith('use:'))sync();
      }
    }
  }
  function pose(){return {x:camera.x,z:camera.z,floor:camera.floor,yaw:camera.yaw,pitch:camera.pitch,lamp:camera.lamp,warp:camera.warp||0,fitting:Boolean(study?.fitting)};}
  function reflectedPose(view){
    const p=own();
    if(game?.phase!=='active'||!p||p.trapped||p.away||instrument||panel==='inspect')return null;
    const body={...pose(),id:seat};
    if(wiping||calling){
      // The inspection camera moves, the player's feet do not. Face its
      // virtual image behind the pane without changing puzzle or network aim.
      const paneX=wiping?WORLD.washroom.mirror.x:WORLD.spots.rollMirror.targetX;
      const dx=2*paneX-view.x-body.x,dz=view.z-body.z;
      body.yaw=Math.atan2(dx,dz);
      body.pitch=Math.atan2(view.eyeHeight-1.59,Math.hypot(dx,dz));
    }
    return body;
  }
  function captureHint(){
    return (own().caughtByBell?'발소리를 들켰다. ':'')+'2-B 폐교실 분실물 사물함에 갇혔다. '+RULES.lockerThought(game);
  }
  function releaseHint(){
    return (session?'동료가 문을 열었다.':'잠금쇠가 열렸다.')+
      (!game.book && game.bookDrop && !game.bookDrop.id?' 수첩을 떨어뜨렸다. N으로 위치를 확인하자.':'');
  }
  function command(action='',target) {
    if(!game || game.phase!=='active')return;
    if(session){
      if(action && pending.length<10)pending.push(action==='use'?'use:'+target:action);
      sync();return;
    }
    const switchRoom=action==='use'?WORLD.roomAt(camera.floor,camera.x,camera.z):null;
    const previousLight=game.lights?.[switchRoom?.id],previousDay=game.day,before=own().trapped;
    const hadSurname=game.mystery?.roll?.letters[0];
    const oldLatch=game.eastLatch,oldFuse=game.mystery.pa?.usedAt;
    const result=RULES.step(game,seat,pose(),action,soloClock);
    if(game.eastLatch!==oldLatch)hearLatch(oldLatch);
    checkpoint(Boolean(action||result.teleport));
    if(previousDay!==game.day){enterSecondDay(previousDay===1 && action==='use');return;}
    if(switchRoom && !result?.teleport && game.phase==='active')roomSwitchChange(switchRoom,previousLight);
    if(result?.teleport||own().floor!==camera.floor||own().warp!==camera.warp)copyPose(own());
    if(before!==own().trapped && own().trapped){setPanel('');toast([result.notice,captureHint()].filter(Boolean).join(' '));}
    else if(before && !own().trapped)toast(releaseHint());
    else if(wiping)refreshGlass(action);
    else if(calling)refreshCall(action,result.teleport);
    else if(mixer && action.startsWith('pa:'))refreshMixer(action,result.teleport);
    else if(panel==='piano' && oldFuse==null && game.mystery.pa?.usedAt!=null)fuseClick();
    else if(study?.fitting && action.startsWith('fit:'))updateFit(result);
    else if(study?.scraps && action.startsWith('align:'))refreshScraps(true);
    else if(deck && action.startsWith('tape:'))refreshTape(result.notice);
    else if(tagStudy && action.startsWith('tag:'))refreshTag();
    else if(result.examined && !panel)inspect(result,!hadSurname);
    else if(result?.notice && !action.startsWith('slip:') && !(panel==='sealing' && action.startsWith('seal:') && !game.music.sealed))toast(result.notice);
    if(game.phase==='won'||game.phase==='lost')ending();hud(true);
  }
  function interact(){
    if(!isPlaying())return;
    wakeAudio();const c=RULES.context(game,seat,pose());
    if(!c.target)return;
    if(c.kind==='fitting'){openFit();return;}
    if(c.kind==='wipe'){openGlass();return;}
    if(c.kind==='roll'){rollDialog();return;}
    if(c.target==='piano' && game.music.progress===3 && game.mystery.sealFit){
      showStudy(MYSTERY.sealRecord(game),'piano');return;
    }
    if(c.kind==='seal'){openLid();return;}
    if(c.kind==='piano' && !game.music.sealed){
      command('use',c.target);
      if(isPlaying()&&!own().trapped&&game.music.startedAt)piano();
      return;
    }
    command(own().trapped?'knock':'use',c.target);
  }
  function openGlass(demo=false){
    const pane=WORLD.washroom.mirror;
    const hit=camera.z+(pane.x-camera.x)/Math.tan(camera.yaw);
    wiping={z:pane.z+(hit>pane.z?.5:-.5)*pane.half,pending:0,start:null,demo};
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('glass','김 서린 거울',
      '<span id="glassLine" aria-live="polite"></span><button id="sweepGlass" data-do="sweepGlass"></button>',demo?'glassVisit glassKnock':'glassVisit');
    refreshGlass();
  }
  function refreshGlass(action=''){
    if(action.startsWith('wipe:'))wiping.pending&=~(1<<Number(action[5]));
    if(!MYSTERY.mirrorVisible(game,pose())){
      closePanel(false);
      toast(!game.washroom.taps.some(Boolean)?'물소리가 끊기고 김이 걷혔다.':'불빛에 글씨가 묻혔다. 손전등만 남겨 보자.');
      return;
    }
    const m=game.mystery,found=m.mirrorNote;
    if(wiping.demo){
      const beat=MYSTERY.mirrorBeat(game,session?game.tickAt:soloClock);
      const line=!beat?(m.deskRead?'손이 사라졌다. 거울 속 문틈에만 빛이 닿지 않는다.':'김이 걷힌 자리에 「1-A 청소 당번」이라고 적혀 있다.'):
        beat.replies===2?'두 번째 손자국. 대답이 끝나도 손은 움직이지 않는다.':
        beat.replies===1?'똑. 유리 안쪽에서 작은 손자국이 답했다.':
        ['거울 틈을 잡은 손. 내 손은 아직 아래에 있다.','똑.','똑, 똑.','똑, 똑, 똑. 손가락이 멎었다.'][beat.knocks];
      setText($('modalTitle'),'03번 칸 · 문 아래');
      setText($('glassLine'),line);
      setText($('sweepGlass'),'물러서기　E');
      return;
    }
    const line=found?(m.chalkNotes.length?'세 음이 모였다. 피아노 앞에서 수첩을 펼치자.':'글씨 옆에 작은 칠판이 그려져 있다. 앞의 두 음은 거기에 있을까?'):
      game.washroom.cleared?'아직 흐린 곳이 있다. 남은 자국도 닦아 보자.':'붉은 자국을 따라 유리를 좌우로 문지르세요.';
    setText($('modalTitle'),found?'셋째 음 「'+found+'」을 기록했다':'김 서린 거울');
    setText($('glassLine'),line);
    setText($('sweepGlass'),found?'조사 마치기　E':'소매로 닦기　E');
  }
  // Use the same perspective for pointer contact and the close-up. The player
  // remains at the basin, including the pose sent to the co-op server.
  function glassCamera(){
    const pane=WORLD.washroom.mirror,d=Math.max(.84,.81*pane.half*innerHeight/innerWidth);
    return {...camera,glassPose:pose(),x:pane.x+d,z:wiping.z,yaw:-Math.PI/2,pitch:0,
      eyeHeight:(pane.high+pane.low)/2-.085,swipeX:wiping.u,swipeY:wiping.v};
  }
  function wipeAt(u,v){
    if(!wiping||wiping.demo||game.mystery.mirrorNote)return;
    wiping.u=u;wiping.v=v;
    if(u<.045||u>.955||v<.26||v>.74){wiping.last=null;return;}
    const next=Math.max(0,Math.min(4,Math.floor((u-.10)/.16)));
    const first=wiping.last??next,dir=next<first?-1:1;
    wiping.last=next;
    // Fill gaps between successive hits, including a fast swipe on a slow GPU.
    for(let i=first;wiping && i!==next+dir;i+=dir){
      if((game.washroom.cleared|wiping.pending)&(1<<i))continue;
      if(session && pending.length>=10)break;
      wiping.pending|=1<<i;
      command('wipe:'+i);
    }
  }
  function touchGlass(e){
    const pane=WORLD.washroom.mirror,c=glassCamera(),ppm=.74*innerHeight/(c.x-pane.x);
    wipeAt(.5+(e.clientX-innerWidth/2)/(ppm*pane.half),
      (pane.high-c.eyeHeight+(e.clientY-innerHeight/2)/ppm)/(pane.high-pane.low));
  }
  function endStroke(){
    if(wiping){wiping.last=null;wiping.u=wiping.v=undefined;wiping.start=null;}
  }
  function sweepGlass(){
    if(!wiping)return;
    if(wiping.demo || game.mystery.mirrorNote){closePanel();return;}
    if(wiping.start!=null)return;
    drag=null;endStroke();wiping.start=performance.now();wipeAt(.16,.5);
  }
  function advanceSweep(t){
    if(wiping?.start==null)return;
    const q=Math.max(0,Math.min(1,(t-wiping.start)/1400));
    wipeAt(.16+q*.68,.5+.055*Math.sin(7*q));
    if(q===1||game.mystery.mirrorNote)endStroke();
  }
  let inspected='',tapeHiss,study=null,deck=null,tagStudy=null,inspectedPull;
  let registerStart=-Infinity;
  let clockStart=null;
  const clockSmudge='초침 끝에 묻은 검은 얼룩. 빛을 기울이면 가장자리가 갈라진다.';
  function readClock(notice){
    clockStart=null;
    modal('inspect','멈춘 괘종시계','<div class="evidenceLine">현관　/　유리 안쪽의 글씨</div>'+
      '<p>'+escapeHtml(notice)+'</p><p id="clockLine" class="evidenceBack" role="status">'+clockSmudge+'</p>'+
      '<div class="row"><button data-do="tiltClock" id="tiltClock">비스듬히 비추기</button>'+
      '<button data-do="close">물러서기　E</button></div>','evidence clockStudy');
  }
  function tiltClock(){
    if(panel!=='inspect'||inspected!=='hallClock')return;
    if(clockStart!==null){clockStart=null;return;}
    clockStart=matchMedia('(prefers-reduced-motion: reduce)').matches?-Infinity:performance.now();
  }
  function clockCamera(spot,cropX,cropY){
    // Ten marks on a motionless dial. This observation is independent of
    // the real bell and keeps running while the solo simulation is paused.
    const active=clockStart!==null;
    const age=active?Math.max(0,performance.now()-clockStart):0;
    const progress=(t,d)=>{const k=Math.max(0,Math.min(1,(age-t)/d));return k*k*(3-2*k);};
    const focus=progress(0,540),ticks=Math.min(10,Math.floor(age/1000));
    const shadow=ticks+(ticks<10?progress(ticks*1000+842,158):0);
    const marks=age>=3200?2:age>=2000?1:0;
    setText($('tiltClock'),active?'빛 거두기':'비스듬히 비추기');
    setText($('clockLine'),!active?clockSmudge:
      ticks===10?'그림자가 열 칸 만에 멎었다. 작은 발자국은 뒤축에 한 줄이 비었다.':
      marks===2?'한 걸음 뒤에 또 하나. 내 신발과는 크기가 다르다.':
      marks===1?'유리 안에 젖은 발자국이 찍혔다.':'붉은 초침은 그대론데 그림자만 움직인다.');
    const ratio=innerHeight*cropY/(innerWidth*cropX);
    const d=Math.max(.884-.424*focus,(.54-.12*focus)*ratio);
    const side=.115*focus;
    return {floor:1,x:spot.targetX-side,z:spot.targetZ+d,eyeHeight:spot.targetY-.195*(1-focus),
      yaw:Math.PI-Math.atan2(side,d),pitch:0,lamp:camera.lamp,cropX,cropY,
      regulator:{shift:shadow,marks}};
  }
  function resetStudy(){
    const sheet=inspected.startsWith('seal')||inspected==='loanCard';
    study={sheet,flip:false,compare:0,turn:inspected==='chestPin'?.83:sheet?.04:inspected==='heart'?0:-.19,
      tilt:sheet?1.32:inspected==='chestPin'?.53:.82};
    if(inspected==='stallKey'){study.tilt=1.24;study.turn=-.10;study.zoom=false;}
    if(inspected==='wetTrace'){study.sheet=true;study.tilt=1.39;study.turn=-.062;study.zoom=false;}
    if(inspected==='heart')study.tilt=1.28;
    if(inspected==='sealPair'){study.tilt=1.44;study.turn=0;}
    if(inspected==='loanCard'){study.tilt=1.49;study.turn=-.02;}
  }
  function heartText(){
    setText($('flipHeart'),study.flip?'앞면 보기':'뒤집기');
    setText($('itemLead'),!study.flip?'뒷면의 금속판을 살펴보자.':!game.mystery.chestPin?
      '테두리에서 끊긴 파란 선. 실험대에 남겨 둔 황동 핀에도 같은 물감이 묻어 있을까?':
      game.mystery.stubDriver?'황동 핀 머리에 묻은 물감과 금속판의 선이 꼭 같은 굵기다.':
      '핀의 일자 홈을 돌릴 공구가 필요하다. 이젤을 고칠 때 쓴 건 어디에 뒀지?');
  }
  function openFit(){
    inspected='fitting';
    study={fitting:true,turn:0,tilt:1.48,flip:true,clicks:0,shown:0,movedAt:0,busy:false,error:''};
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('inspect','심장 고정','<div class="evidenceLine">과학실　/　표본 조립</div>'+
      '<p>핀 머리와 바깥 테에 파란 물감이 묻어 있다. 끊긴 선이 이어지도록 핀을 돌리자.</p>'+
      '<p class="evidenceBack" role="status" id="fitLight"></p>'+
      '<div class="turnHint">좌우로 드래그하거나 ← → 키로 한 칸씩 돌립니다.</div>'+
      '<div class="row"><button data-do="pinLeft" aria-label="왼쪽으로 한 칸">↶ 왼쪽</button>'+
      '<button data-do="pinRight" aria-label="오른쪽으로 한 칸">오른쪽 ↷</button>'+
      '<button id="lockPin" data-do="lockPin">고정하기　E</button></div>'+
      '<span class="pinReading" id="pinReading" aria-live="polite"></span>','evidence specimen pinStudy');
    dlg.scrollTop=0;updateFit();
  }
  function pinPosition(){
    const t=Math.min(1,Math.max(0,(performance.now()-study.movedAt)/135));
    return study.shown+(study.clicks-study.shown)*t*t*(3-2*t);
  }
  function updateFit(reply=null){
    if(!study?.fitting)return;
    if(game.science.installed){
      closePanel(!session);toast(reply?.notice||'딸깍. 모형 어깨의 흰 실밥이 떨린다.');return;
    }
    if(RULES.context(game,seat,pose()).kind!=='fitting'){
      closePanel(false);toast('모형의 가슴이 손에서 멀어졌다.');return;
    }
    if(reply){
      study.busy=false;
      study.error=reply.notice||'핀이 튕겨 나왔다. 자국을 다시 맞춰 보자.';
      study.shockAt=performance.now();
    }
    const ready=RULES.pinSupported(game,seat);
    $('lockPin').disabled=!ready || study.busy;
    const turn=(study.clicks%8+8)%8;
    const bearings=['위','오른쪽 위','오른쪽','오른쪽 아래','아래','왼쪽 아래','왼쪽','왼쪽 위'];
    const reading='핀 머리　'+bearings[turn]+'　·　바깥 테　'+bearings[RULES.pinMark(game)];
    $('pinReading').setAttribute('aria-label',reading);
    setText($('pinReading'),study.error?reading:'핀 머리　'+bearings[turn]);
    const threat=game.science;
    const retreat=threat.pursuing===seat && threat.due && game.tickAt>=threat.due-4000;
    setText($('fitLight'),retreat?'모형이 손을 덮친다. 핀을 놓고 얼굴을 비춰!':
      !ready?(peerAway?'동료와 연결이 끊겼다.':'불빛이 사라졌다. 동료가 모형의 얼굴을 비춰야 한다.'):
      study.busy?'핀을 누르고 있다.':study.error||(session?'동료가 얼굴을 비추고 있다.':'받침대에 고정한 불빛 아래서 눈동자가 멎었다.'));
  }
  function rotatePin(delta){
    if(!study?.fitting || study.busy || !delta)return;
    study.shown=pinPosition();study.movedAt=performance.now();study.clicks+=delta;
    study.error='';tone(158,.026,.046,0,'triangle');updateFit();
  }
  function lockPin(){
    if(!study?.fitting || study.busy || !RULES.pinSupported(game,seat))return;
    study.busy=true;updateFit();
    command('fit:'+((study.clicks%8+8)%8));
  }
  function turnItem(dx,dy){
    if(!study || panel!=='inspect')return;
    if(study.fitting || study.scraps)return;
    study.turn+=dx;
    study.tilt=Math.max(study.sheet?.64:.23,Math.min(1.54,study.tilt+dy));
  }
  function inspectItem(key){
    if(panel!=='journal')return;
    if(key==='wetTrace' && game.book===seat){
      const item=MYSTERY.traceRecord(game);
      if(item)showStudy(item);
      return;
    }
    if(key==='rollShoes' && game.book===seat && game.mystery.roll.shoes && !game.mystery.roll.released){
      showStudy(MYSTERY.shoeRecord(game));return;
    }
    const item=MYSTERY.evidence(game,seat).find(f=>f.key===key);
    if(!item)return;
    showStudy(item);
  }
  function updateSoles(){
    const t=study.compare;
    setText($('flipShoe'),study.flip?'윗면 보기':'밑창 보기');
    $('traceCompare').hidden=!study.flip || !game.mystery.roll.trace;
    $('seeTrace').hidden=game.book!==seat || !MYSTERY.traceRecord(game);
    setText($('soleHint'),study.flip && game.mystery.roll.trace?'밑창을 눌러 자국을 대거나 떼세요. 드래그로 돌릴 수 있습니다.':'드래그하거나 방향키로 돌려 보세요.');
    setText($('traceCompare'),t<0?'오른쪽에 대기':t>0?'발자국 떼기':'왼쪽에 대기');
    setText($('itemLead'),t<0?'한 줄이 남는다. 복도에 찍힌 자국에는 이쪽 뒤축의 두 번째 줄이 없었다.':
      t>0?(game.mystery.roll.traceNight===2?
        '뜯겨 나간 자리까지 딱 맞는다. 내가 멈추고도 한 걸음 더 걸은 건 1-B의 13번이었다.':
        '뜯겨 나간 자리까지 딱 맞는다. 종이 울릴 때 내 앞에 멈춰 선 건 1-B의 13번이었다.'):
      study.flip && game.mystery.roll.trace?'수첩에 옮긴 마지막 발자국을 한 짝씩 대 보자. 어느 쪽에서 한 줄이 비었지?':
      MYSTERY.shoeRecord(game).lead);
  }
  function traceText(item=MYSTERY.traceRecord(game)){
    setText($('itemLead'),item.lead);
    setText($('focusHeel'),study.zoom?'종이 전체':'뒤축 확대');
    $('checkSoles').hidden=game.book!==seat || !game.mystery.roll.shoes;
  }
  // Unproject a tap onto the tread plane. The paper stays registered to
  // the chosen shoe even after turning the pair around on a narrow screen.
  function tapSole(x,y){
    if(!study?.flip || inspected!=='rollShoes' || !game.mystery.roll.trace)return;
    const v=closeUp(),h=innerHeight*v.cropY,w=innerWidth*v.cropX;
    const nx=(x-w*.5)/(.74*h),ny=(h*.5-y)/(.74*h);
    const ct=Math.cos(-v.pitch),st=Math.sin(-v.pitch),c=Math.cos(v.turn),s=Math.sin(v.turn);
    if(st-ny*ct<=0)return;
    const d=(v.eyeHeight-.085)/(st-ny*ct);
    const a=v.x+nx*d,b=v.z-(ct+ny*st)*d;
    const u=a*c-b*s,z=b*c+a*s;
    if(Math.abs(Math.abs(u)-.062)>.058 || Math.abs(z)>.138)return;
    const side=Math.sign(u);
    study.compare=study.compare===side?0:side;
    updateSoles();
  }
  function sealBackText(id,back,frontText){
    const el=$(id);
    if(!back){el.setAttribute('aria-label',frontText);setText(el,frontText);return;}
    const marks=RULES.sealOrder(game).map(i=>WORLD.lid.names[i]);
    // The illustration is the clue. Describe it for readers without a view of the lid.
    el.setAttribute('aria-label','피아노 그림 아래, 왼쪽부터 '+marks.join(', '));
    setText(el,game.practice?'앞면에 찍을 순서　'+marks.join(' → '):'피아노 그림 아래, 세 무늬가 나란히 찍혀 있다.');
  }
  function sealText(item=MYSTERY.sealRecord(game)){
    setText($('flipSeal'),study.flip?'앞면 보기':'뒷면 보기');
    sealBackText('itemLead',study.flip,item.lead);
  }
  // The notebook, both finders and the piano all refer to one torn sheet.
  // A drag stays local until release. Only the seven notches are sent.
  const paperStep=.026;
  function showScraps(item,pickup){
    const fit=game.mystery.sealFit;
    study.scraps={...fit};study.turn=0;study.tilt=1.44;
    clearTimeout(toastTimer);$('toast').textContent='';
    const back=pickup || game.book!==seat?'<button data-do="close">내려놓기</button>':'<button data-do="openNotes">수첩으로</button>';
    modal('inspect',item.title,'<div class="evidenceLine">'+escapeHtml(item.from)+'</div>'+
      '<p>'+escapeHtml(item.note)+'</p><p class="evidenceBack" id="itemLead" aria-live="polite">'+escapeHtml(item.lead)+'</p>'+
      '<div class="turnHint">오른쪽 조각을 눌러 돌리고 위아래로 끌어 보세요.<span> 키보드는 스페이스바와 ↑ ↓를 사용하세요.</span></div>'+
      '<div class="row"><button data-do="rotatePaper" id="rotatePaper">반 바퀴 돌리기</button>'+
      '<button data-do="raisePaper" id="raisePaper">↑ 올리기</button><button data-do="lowerPaper" id="lowerPaper">↓ 내리기</button>'+
      back+'</div><div id="paperStatus" role="status"></div>','evidence specimen mending');
    dlg.scrollTop=0;paperControls();
  }
  function paperControls(){
    const f=study.scraps;
    $('raisePaper').disabled=f.dy<=-3;
    $('lowerPaper').disabled=f.dy>=3;
    // The running clock is above the paper so it stays in view when scrolling.
    setText($('paperStatus'),session?'두 사람이 같은 조각을 움직입니다.':'');
  }
  function paperPose(){
    if(study.heldPaper)return study.heldPaper;
    const f=study.scraps,move=study.sliding;
    const dy=drag?.paper?drag.offset:(f?.dy||0);
    const z=dy*paperStep,gap=f ? .056 : 0,turn=f?.turned?Math.PI:0;
    if(!move)return {z,gap,turn,lift:drag?.paper ? .008 : 0};
    const t=Math.min(1,Math.max(0,(performance.now()-move.at)/move.ms)),ease=t*t*(3-2*t);
    if(t===1)study.sliding=null;
    const tween=(a,b)=>a+(b-a)*ease;
    return {z:tween(move.from.z,z),gap:tween(move.from.gap,gap),turn:tween(move.from.turn,turn),
      lift:tween(move.from.lift,0)+Math.sin(Math.PI*t)*.016};
  }
  function slidePaper(from,ms){
    study.sliding=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{from,at:performance.now(),ms};
  }
  function refreshScraps(reply=false){
    const item=MYSTERY.sealRecord(game),f=game.mystery.sealFit,old=study.scraps;
    if(!item){closePanel(false);return;}
    if(inspected!==item.key){showStudy(item,study.pickup);return;}
    if(!old){if(inspected==='sealPair')sealText(item);return;}
    if(!f || old.revision!==f.revision || reply){
      const from=paperPose();
      study.heldPaper=null;
      if(drag?.paper)drag=null;
      if(!f){
        showStudy(item,study.pickup);
        slidePaper(from,520);
        return;
      }
      study.scraps={...f};
      slidePaper(from,old.turned!==f.turned?400:160);
      setText($('itemLead'),item.lead);
    }
    paperControls();
  }
  function movePaper(n,rotate=false,held=null){
    const f=study?.scraps;
    if(!f || f.waiting || drag?.paper)return;
    const dy=Math.max(-3,Math.min(3,f.dy+n)),turned=rotate?!f.turned:f.turned;
    if(dy===f.dy && f.turned===turned){
      if(held)slidePaper(held,135);
      return;
    }
    if(session){
      if(pending.length>=10)return;
      f.waiting=true;
    }
    study.heldPaper=held;
    command('align:'+f.revision+':'+dy+':'+Number(turned));
  }
  function grabPaper(e){
    if(study.scraps.waiting)return;
    const v=closeUp(),h=innerHeight*v.cropY;
    // Leave the fixed left piece alone. Account for perspective at the top
    // and bottom of the desk before measuring the point in paper space.
    const nx=(e.clientX-innerWidth*v.cropX*.5)/(.74*h),ny=(h*.5-e.clientY)/(.74*h);
    const c=Math.cos(-v.pitch),s=Math.sin(-v.pitch),d=(v.eyeHeight-.003)/(s-ny*c);
    const x=v.x+nx*d,z=v.z-(c+ny*s)*d;
    if(x<.023 || x>.246 || Math.abs(z-v.sealFit.z)>.205)return;
    study.sliding=null;
    drag={paper:true,id:e.pointerId,x:e.clientX,y:e.clientY,offset:study.scraps.dy,scale:h*.74*paperStep*s/d};
  }
  function keyText(item=MYSTERY.keyRecord(game)){
    setText($('itemNote'),study.flip?item.backNote:item.note);
    setText($('itemLead'),study.flip?item.backLead:item.lead);
    setText($('flipKey'),study.flip?'앞면 보기':'꼬리표 뒤집기');
    setText($('focusKey'),study.zoom?'열쇠 전체':'꼬리표 확대');
  }
  function keyViewProgress(){
    const m=study.keyMotion;
    if(!m)return {face:+study.flip,zoom:+study.zoom};
    const t=Math.min(1,Math.max(0,(performance.now()-m.start)/m.duration));
    const a=t*t*(3-2*t);
    if(t===1)study.keyMotion=null;
    return {face:m.face+(+study.flip-m.face)*a,zoom:m.zoom+(+study.zoom-m.zoom)*a};
  }
  function moveKey(flip){
    if(!study||inspected!=='stallKey')return;
    const from=keyViewProgress();
    study.keyMotion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:
      {...from,start:performance.now(),duration:flip?680:390};
    if(flip){study.flip=!study.flip;study.zoom=true;}
    else study.zoom=!study.zoom;
    study.turn=0;study.tilt=1.38;
    keyText();
  }
  function loanTray(){
    return '<section id="loanTray" hidden aria-label="약품장에 남은 절취 쪽지"><div id="loanTip" role="status"></div>'+
      '<div class="loanSlips" id="loanSlips"></div></section>';
  }
  function refreshSlips(){
    const tray=$('loanTray');
    if(!tray)return;
    const slips=MYSTERY.loanSlip(game,seat);
    tray.hidden=!slips;
    const compact=panel==='inspect';
    if(compact)$('compareCard').hidden=game.book!==seat || game.day!==1;
    const digest=slips&&[compact,slips.mine,slips.peer,...slips.rows.map(r=>r.done)].join(':');
    // Follow a newly accepted personal slip once. Reviewing floor 1 or a
    // partner claiming their own tool must not yank the plan back to floor 2.
    const picked=slips?.mine && tray.slipState && tray.mine!==slips.mine;
    tray.mine=slips?.mine;
    if(picked && panel==='map' && mapFloor===1){
      mapFloor=2;openMap(false);dlg.scrollTop=0;return;
    }
    if(tray.slipState===digest)return;
    tray.slipState=digest;
    const list=$('loanSlips');
    if(!slips){list.innerHTML='';if(panel==='map' && $('slipMarks'))$('slipMarks').innerHTML='';return;}
    const {mine,peer,rows}=slips;
    const current=rows.find(row=>row.key===mine),mate=rows.find(row=>row.key===peer);
    const complete=rows.every(row=>row.done);
    const tip=complete?'두 공구에 묻은 물감이 심장 뒷면과 같은 파란색이다.':
      current?'내 쪽지　2층 '+current.place+' · '+current.title:
      compact?'한 장을 떼어 배치도(M)에 끼우세요.':'교구 대출표　·　2층에서 찾을 공구를 고르세요.';
    setText($('loanTip'),tip+(mate?'　/　동료　'+mate.place+' · '+mate.title:''));
    const focused=document.activeElement;
    const index=focused && list.contains?.(focused)?Array.from(list.children).indexOf(focused):-1;
    list.innerHTML=rows.map(row=>loanStub(row,row.done?'done':row.key===mine?'mine':row.key===peer?'peer':'open',
      {compact,coop:game.mode==='coop'})).join('');
    if(index>=0)(list.children[index].disabled?dlg:list.children[index]).focus({preventScroll:true});
    if(panel==='map'){
      const ink=$('slipMarks');
      if(ink)ink.innerHTML=mapFloor!==2?'':rows.map(row=>{
        const own=row.key===mine;
        if(!own && row.key!==peer)return '';
        const r=WORLD.floors[2].rooms.find(room=>room.id===row.room);
        const x=(r.x1+r.x2)*9+6,y=(r.z1+r.z2)*9+16;
        const scroll=dlg.querySelector('.mapScroll');
        if(own && scroll && scroll.scrollWidth>scroll.clientWidth){
          scroll.scrollLeft=x/(WORLD.width*18+12)*scroll.scrollWidth-scroll.clientWidth/2;
        }
        return '<path d="M'+(x-25)+' '+y+'q19 -3 51 -1m-44 4l38 -2" fill="none" stroke="'+
          (own?'#efd28d':'#91cfe5')+'" stroke-width="2.2" stroke-linecap="round"/>';
      }).join('');
    }
  }
  function chooseSlip(key){
    if(panel!=='map' && !(panel==='inspect' && inspected==='loanCard'))return;
    command('slip:'+key);
    if(!session)refreshSlips();
  }
  function showStudy(item,pickup=false){
    inspected=item.key;resetStudy();
    study.pickup=pickup;
    if(inspected==='sealPair' && game.mystery.sealFit){showScraps(item,pickup);return;}
    const key=inspected==='stallKey',trace=inspected==='wetTrace',shoe=inspected==='rollShoes',card=inspected==='loanCard';
    if(trace && pickup && !matchMedia('(prefers-reduced-motion: reduce)').matches)study.printAt=performance.now();
    const flip=inspected==='heart'?'<button data-do="flipHeart" id="flipHeart">뒤집기</button>':
      inspected==='sealPair'?'<button data-do="flipSeal" id="flipSeal">뒷면 보기</button>'+
        (pickup==='piano'?'<button data-do="affix">뚜껑에 부적 펼치기</button>':''):
      shoe?'<button data-do="flipShoe" id="flipShoe">밑창 보기</button><button id="traceCompare" data-do="traceCompare" hidden>왼쪽에 대기</button><button id="seeTrace" data-do="seeTrace" hidden>기록지 보기</button>':'';
    const back=!pickup && game.book===seat?'<button data-do="openNotes">수첩으로</button>':'<button data-do="close">'+(key?'닫기':'내려놓기')+'</button>';
    const tag=key?'<button data-do="flipKey" id="flipKey">꼬리표 뒤집기</button><button data-do="focusKey" id="focusKey">꼬리표 확대</button>':
      trace?'<button id="focusHeel" data-do="focusHeel">뒤축 확대</button><button id="checkSoles" data-do="checkSoles" hidden>밑창과 대조</button>':'';
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('inspect',item.title,'<div class="evidenceLine">'+escapeHtml(item.from)+'</div>'+
      '<p id="itemNote">'+escapeHtml(item.note)+'</p><p class="evidenceBack" id="itemLead">'+escapeHtml(item.lead)+'</p>'+
      (card?loanTray():'<div class="turnHint"'+(shoe?' id="soleHint"':'')+'>'+(key?'스페이스바로 뒤집고 드래그로 돌려 보세요.':'물건을 드래그하거나 방향키로 돌려 보세요.')+'</div>')+
      '<div class="row">'+tag+'<button data-do="turnLeft" aria-label="왼쪽으로 돌리기">↶</button>'+
      '<button data-do="turnRight" aria-label="오른쪽으로 돌리기">↷</button>'+
      '<button data-do="resetItem">원위치</button>'+flip+back+'</div>',
      'evidence specimen'+(card?' cardStudy':key?' keyStudy':trace||shoe?' traceStudy':inspected==='sealPair'?' matchedSeal':''),
      card?'<button data-do="compareCard" id="compareCard" hidden>수첩과 대조</button>':'');
    if(trace)traceText(item);
    if(shoe)updateSoles();
    if(card)refreshSlips();
    dlg.scrollTop=0;
  }
  function stopTape(){
    for(const stop of deck.stops)stop?.();
    deck.stops=[];
  }
  function playTape(number){
    if(!sound||document.hidden||audioCtx?.state!=='running'||!audioCtx.createBufferSource)return;
    if(!tapeHiss){
      const rate=audioCtx.sampleRate;
      tapeHiss=audioCtx.createBuffer(1,Math.floor(rate*1.5),rate);
      const data=tapeHiss.getChannelData(0);
      let filtered=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate;
        filtered=.93*filtered+.07*(Math.random()*2-1);
        const dropout=t>.61&&t<.78?.08:1;
        data[i]=(filtered+.04*Math.sin(t*367))*Math.min(1,t*36,(1.5-t)*43)*dropout;
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=tapeHiss;gain.gain.value=.14;deck.stops.push(connectShot(source,gain));source.start();
    deck.stops.push(tone(82,.048,.09,0,'sawtooth'));
    if(number===13||number===12)for(const dt of [1.51,1.94])
      deck.stops.push(tone(117,.07,.18,dt,'triangle'),tone(261,.033,.09,dt+.014));
    if(number===13 && WORLD.eastLatch.ready(game)){
      const dx=WORLD.spots.east1.x-camera.x,dz=WORLD.spots.east1.z-camera.z;
      const pan=.72*(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,Math.hypot(dx,dz));
      for(const ms of WORLD.eastLatch.replyMs)deck.stops.push(...chainImpact(ms/1000,.63,pan));
    }
  }
  function recorder(result){
    const controls=['back','play','next'].map((id,i)=>'<button data-tape="'+id+'"><small>'+
      ['◀◀','▶','▶▶'][i]+'</small>'+['되감기','재생','앞으로'][i]+'</button>').join('');
    const touch=['back','play','next'].map(id=>'<button class="deckHit" aria-hidden="true" tabindex="-1" data-tape="'+id+'"></button>').join('');
    modal('inspect','마지막 호명','<div class="evidenceLine">1-C 방송반　/　출석 녹음</div>'+
      '<div class="deckFace"><span>1학년 B반</span><output id="deckTrack"></output></div>'+
      '<div class="deckControls">'+controls+'</div>'+touch+
      '<div class="deckShortcuts">← 되감기　·　Space 재생　·　→ 앞으로</div>'+
      '<p id="deckCaption" aria-live="polite">'+escapeHtml(result.notice)+'</p>'+
      '<p class="evidenceBack" id="deckHint"></p><div class="row"><button data-do="close">내려놓기</button>'+
      '<button id="deckNotes" data-do="openNotes">수첩 보기</button></div>','evidence deck');
    const tape=game.mystery.roll.tape;
    const age=session&&tape?.motion?game.tickAt-tape.at:Infinity;
    deck={stamp:null,started:performance.now()-age,stops:[]};
    refreshTape();fitTape();
  }
  function refreshTape(notice){
    const r=game.mystery.roll,tape=r.tape||{track:16,motion:'',at:null};
    const stamp=[tape.at,tape.motion,tape.track].join('/');
    // Repeating play can have exactly the same game timestamp in paused solo.
    const change=deck.stamp!==null && (deck.stamp!==stamp||(!session&&deck.tape!==tape));
    if(change){
      stopTape();
      const age=session?Math.max(0,game.tickAt-tape.at):0;
      deck.started=performance.now()-age;
      if(tape.motion==='play' && age<300)playTape(tape.track);
      if(!notice)notice='친구가 '+tape.track+'번'+(tape.motion==='play'?'을 재생했다.':'에 맞췄다.');
    }
    deck.stamp=stamp;deck.tape=tape;
    if(notice)setText($('deckCaption'),notice);
    setText($('deckTrack'),String(tape.track).padStart(3,'0'));
    const found=Boolean(r.letters[2]);
    const hint=found?(game.book===seat?'끝 글자 「'+r.letters[2]+'」. ':'수첩에 끝 글자가 남았다. ')+MYSTERY.rollLead(r):
      '릴이 한 칸 돌 때마다 한 사람씩 불렀지. 출석부에서 지워진 건 몇 번이었더라.';
    deck.hint=hint.replace(/([12])-([ABC])/g,'$1‑$2');
    tapeHint(performance.now()-deck.started);
    $('deckNotes').hidden=game.book!==seat;
  }
  function tapeHint(ms){
    const last=deck.tape.track===13 && deck.tape.motion==='play';
    const answer=last && WORLD.eastLatch.ready(game) && ms>=WORLD.eastLatch.replyMs[0] && ms<4200;
    setText($('deckHint'),answer?(ms<WORLD.eastLatch.replyMs[1]?'철컥.':'철컥. 철컥. 벽 너머에서 같은 간격으로.'):
      last && ms<1940?'녹음기 뒤에서 나무 긁는 소리가 난다.':deck.hint);
  }
  function operateDeck(motion){
    if(!deck||!['back','play','next'].includes(motion))return;
    wakeAudio();command('tape:'+motion);
  }
  function fitTape(){
    const cam=closeUp(),f=.74*innerHeight*cam.cropY;
    const c=Math.cos(cam.pitch),s=-Math.sin(cam.pitch);
    const dy=.832+.0805-WORLD.spots.rollTape.targetY;
    function locate(x,z){
      const scale=f/(cam.deckRange-z*c-dy*s);
      return [innerWidth*cam.cropX/2+x*scale,innerHeight*cam.cropY/2+(z*s-dy*c)*scale];
    }
    dlg.querySelectorAll('.deckHit').forEach((b,i)=>{
      const x=.015+.042*i,[l,t]=locate(x-.019,.038),[r,d]=locate(x+.019,.072);
      Object.assign(b.style,{left:l+'px',top:t+'px',width:r-l+'px',height:d-t+'px'});
    });
  }
  function inspectTag(result){
    modal('inspect','실내화 주머니','<div class="evidenceLine">2-A　/　분실물 13번</div>'+
      '<p id="tagCaption" aria-live="polite">'+escapeHtml(result.notice)+'</p>'+
      '<button id="tagTurn" data-do="turnTag"></button>'+
      '<button class="tagHit" aria-hidden="true" tabindex="-1" data-do="turnTag"></button>'+
      '<p id="tagHint" class="evidenceBack"></p><div class="row"><button data-do="close">내려놓기</button>'+
      '<button id="tagNotes" data-do="openNotes">수첩 보기</button></div>','evidence tagStudy');
    tagStudy={started:-Infinity,open:null,caption:result.notice};
    refreshTag();
  }
  function refreshTag(){
    const r=game.mystery.roll,open=Boolean(r.tag?.open);
    if(tagStudy.open!==open){
      // In solo the inspection freezes simulation time. In co-op use the age
      // of the shared event once, without restarting on every snapshot.
      let age=tagStudy.open===null?Infinity:0;
      if(session && r.letters[1] && r.tag?.at!=null)age=Math.max(0,game.tickAt-r.tag.at);
      tagStudy.started=performance.now()-age;
      if(!open && tagStudy.open!==null)tagStudy.caption='명찰을 덮었다. 붉은 끈에서 물이 한 방울 떨어진다.';
      tagStudy.open=open;tagStudy.drawn=null;
    }
    tagStudy.lit=Boolean(own().lamp||game.lights.class2a);
    tagStudy.glyph=open && tagStudy.lit?(session?r.tag.glyph:r.letters[1]):'';
    $('tagNotes').hidden=game.book!==seat;
    tagCamera();
  }
  function turnTag(){
    if(!tagStudy || !tagStudy.lit || performance.now()-tagStudy.started<WORLD.nameTag.duration ||
       retryPacket?.action?.startsWith('tag:') || pending.some(a=>a.startsWith('tag:')))return;
    command(tagStudy.open?'tag:close':'tag:open');
  }
  function tagCamera(){
    const spot=WORLD.spots.rollTag,t=WORLD.nameTag,{yaw,hinge:[u,h,v]}=t;
    const ms=performance.now()-tagStudy.started,{open,glyph,lit}=tagStudy;
    const small=innerWidth<=680,cropX=small?1:.61,cropY=small?.54:1;
    const width=innerWidth*cropX,height=innerHeight*cropY;
    const tilt=1.35,d=Math.max(.243,.282*height/width),reach=d*Math.cos(tilt);
    const a=Math.cos(yaw),b=Math.sin(yaw),busy=ms<t.duration;
    const watching=open && glyph && t.watching(ms);
    const state=[busy,lit,open,glyph,width,height,watching,game.mystery.roll.letters.join('')].join('/');
    if(tagStudy.drawn!==state){
      tagStudy.drawn=state;
      const button=$('tagTurn');
      button.disabled=busy||!lit;
      setText(button,busy?'명찰이 돌아간다…':open?'명찰 덮기':'붉은 끈 당기기');
      setText($('tagCaption'),!lit?'불이 꺼졌다. 손전등을 켜거나 동료에게 불을 부탁하자.':
        busy?'젖은 천이 손끝에 달라붙는다.':!open?tagStudy.caption:watching?'…방금 그림 속 아이가 이쪽을 봤다.':
        glyph?'양옆은 칼로 긁혔다. 가운데 「'+glyph+'」만 붉게 번져 있다.':'젖은 글자가 잘 보이지 않는다. 주머니를 가까이서 비춰 보자.');
      setText($('tagHint'),!lit?'주머니를 내려놓고 F를 누르면 손전등을 켤 수 있다.':
        busy?'…':open && glyph?MYSTERY.rollLead(game.mystery.roll):
        '명찰을 누르거나 스페이스바로 뒤집을 수 있다.');
      // Project the free edge on the same camera used to draw the leaf.
      const angle=t.angle(open,ms),x=.077*Math.cos(angle),y=.077*Math.sin(angle);
      const scale=.74*height/(d-y*Math.sin(tilt));
      dlg.querySelectorAll('.tagHit').forEach(hit=>{
        hit.disabled=button.disabled;
        Object.assign(hit.style,{left:width/2+(x-.079)*scale+'px',
          top:height/2-(.039+y*Math.cos(tilt))*scale+'px',width:.158*scale+'px',height:.078*scale+'px'});
      });
    }
    return {floor:spot.floor,x:spot.targetX+u*a+(v+reach)*b,z:spot.targetZ+(v+reach)*a-u*b,
      eyeHeight:.832+h+d*Math.sin(tilt),yaw:yaw+Math.PI,pitch:-tilt,lamp:camera.lamp,
      cropX,cropY,tagElapsed:ms};
  }
  // The room's analogue meters and the four hit areas share a projection.
  // The inspection clock drives the needle movement even in paused solo play.
  function fitMixer(){
    const width=Math.max(1,innerWidth),height=Math.max(1,innerHeight);
    const top=$('paStatus').getBoundingClientRect().bottom+8;
    const end=$('paLog').getBoundingClientRect().top-10;
    const area=Math.max(80,end-top);
    const w=Math.min(width*.94,area*2.15,1060),h=w/2.15;
    const bounds={x:(width-w)/2,y:top+(area-h)/2,w,h};
    for(const [name,value] of Object.entries(bounds))dlg.style.setProperty('--pa-'+name,value+'px');
    const view=paMixerView(bounds);
    mixer.view={...view,paMixer:{bounds,width,height,phase:1}};
    for(const b of dlg.querySelectorAll('[data-line]')){
      const {x,y,size}=view.buttons[Number(b.dataset.line)];
      const edge=Math.max(44,Math.min(size,w*.223));
      Object.assign(b.style,{left:x+'px',top:y+'px',width:edge+'px',height:edge+'px'});
    }
  }
  function openMixer(){
    study=null;inspected='paMixer';
    clearTimeout(toastTimer);$('toast').textContent='';
    const switches=[0,1,2,3].map(i=>'<button type="button" data-line="'+i+
      '" aria-keyshortcuts="'+(i+1)+'"></button>').join('');
    modal('inspect','방송실 차단기','<div id="paStatus" role="status"></div>'+
      '<div class="paLines" role="group" aria-label="스피커 회선">'+switches+'</div>'+
      '<div id="paLog"><p id="paMessage"></p><p id="paKeys"></p></div>','keyboardDialog paDialog');
    mixer={revision:game.mystery.pa.revision,started:-Infinity,pending:false,view:null};
    refreshMixer('');
  }
  function refreshMixer(action,teleported=false){
    const state=game.mystery.pa;
    if(teleported || !state || !MYSTERY.canMix(game,own())){
      closePanel(false);
      if(game.music.startedAt)toast('스피커에서 피아노 소리가 난다. 스위치가 굳었다.');
      return;
    }
    if(action.startsWith('pa:'))mixer.pending=false;
    if(mixer.revision===state.revision && mixer.view)return;
    if(mixer.revision!==state.revision){
      mixer.revision=state.revision;mixer.started=performance.now();
      if(sound && !document.hidden && audioCtx?.state==='running' && audioCtx.createBufferSource){
        const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
        source.buffer=switchClip(false);gain.gain.value=.27;
        connectShot(source,gain,.34*(state.last-1.5));source.start();
        if(!state.mask)tone(91,.05,.23,.1,'triangle');
      }
    }
    const off=!state.mask,spent=state.usedAt!=null;
    const on=[];
    for(const button of dlg.querySelectorAll('[data-line]')){
      const i=Number(button.dataset.line),active=Boolean(state.mask&(1<<i));
      if(active)on.push(i+1);
      button.setAttribute('aria-label',(i+1)+'번 회선, '+(active?'켜짐':'꺼짐'));
      button.setAttribute('aria-pressed',String(active));
      button.disabled=off;
    }
    setText($('paStatus'),off?(spent?'퓨즈가 끊어졌다':'스피커 차단됨'):'켜진 회선　'+on.join(' · ')+'번');
    setText($('paMessage'),spent?'퓨즈가 검게 탔다. 이제는 옆방의 발소리까지 선명하다.':
      off?'잡음이 끊겼다. 한 음쯤 틀려도 문밖의 아이는 듣지 못할 거야.':
      state.revision?'옆 회선도 같이 움직인다. 바늘이 전부 왼쪽에 누우면 이 잡음도 멎을까?':
      '「바늘이 다 잠든 날, 건반을 한 번 잘못 눌렀는데도 그 애는 문밖을 지나갔다.」');
    const touch=matchMedia('(pointer:coarse)').matches;
    setText($('paKeys'),off?(touch?'닫기 버튼으로 돌아가기':'E 또는 Esc로 돌아가기'):
      touch?'스위치를 눌러 보세요.':'스위치 클릭　·　숫자 1 – 4');
    if(off && document.activeElement?.disabled)dlg.querySelector('.close')?.focus();
    if(!mixer.view)fitMixer();
  }
  function flipLine(index){
    if(!mixer || mixer.pending || !game.mystery.pa?.mask)return;
    wakeAudio();mixer.pending=true;
    command('pa:'+mixer.revision+':'+index);
  }
  // The close-up looks straight at the stall doors. The basin is on the
  // left and the mop rack on the right. Each sound is also described in ink.
  const threadCues=[];
  function stopThreadSound(){
    for(const stop of threadCues)stop?.();
    threadCues.length=0;
  }
  function threadSound(spot){
    if(!sound || document.hidden || audioCtx?.state!=='running')return;
    if(spot==='ragRack'){
      threadCues.push(tone(136,.056,.16,0,'triangle',.78),tone(453,.018,.09,.011,'sine',.78));
    }else if(spot==='ragStall1'){
      for(const [delay,pan] of [[0,-.9],[.28,-.57]]){
        threadCues.push(tone(1040,.026,.065,delay,'sine',pan),tone(770,.013,.12,delay+.055,'sine',pan));
      }
    }else if(spot==='ragStall2'){
      threadCues.push(...chainImpact(0,.62,-.72),...chainImpact(.24,.85,0));
    }
  }
  function inspect(result,newSurname=false){
    if(result.examined==='paMixer'){openMixer();return;}
    if(result.examined==='mirrorKnock'){
      if(MYSTERY.mirrorBeat(game) && MYSTERY.mirrorVisible(game,pose()))openGlass(true);
      else toast(result.notice);
      return;
    }
    if(['sealLeft','sealRight','sealPair'].includes(result.examined)){
      const item=MYSTERY.sealRecord(game);
      if(item)showStudy(item,true);
      return;
    }
    if(result.examined==='wetTrace'){
      const item=MYSTERY.traceRecord(game);
      if(item)showStudy(item,true);
      return;
    }
    if(result.examined==='stallKey'){
      const item=MYSTERY.keyRecord(game);
      if(item)showStudy(item,true);
      return;
    }
    if(result.examined==='loanCard'){showStudy(MYSTERY.loanCard(game),true);return;}
    if(result.examined==='rollShoes'){showStudy(MYSTERY.shoeRecord(game));return;}
    study=null;
    inspected=result.examined;
    if(inspected==='hallClock'){readClock(result.notice);return;}
    if(inspected==='pullNote')inspectedPull=WORLD.musicPulls[result.mount];
    clearTimeout(toastTimer);$('toast').textContent='';
    if(inspected==='rollTape'){recorder(result);return;}
    if(inspected==='rollTag'){inspectTag(result);return;}
    const roll=game.mystery.roll;
    registerStart=inspected==='rollBook' && newSurname && roll.letters[0]?performance.now():-Infinity;
    const [line,title,note]={
      pullNote:['음악실　/　합주 연습','창가의 추',MYSTERY.pullLead(game)],
      deskMemo:['1-A　/　김서윤','접힌 당번 쪽지',MYSTERY.papers.deskMemo.margin],
      broadcastLog:['숙직실　/　야간 순찰','숙직 일지',MYSTERY.papers.broadcastLog.margin],
      looseThread:['화장실　/　열쇠가 떨어진 자리','젖은 실밥',MYSTERY.fibers[game.mystery.ragSpot]?.margin],
      rollBook:roll.released?['1-B　/　출석 13번','돌아온 이름']:['1-B　/　결석 13번','출석부의 빈칸']
    }[inspected];
    const register=inspected==='rollBook';
    const slip=!register?'':'<div class="registerSlip"><span>13번</span>'+roll.letters.map((v,i)=>{
      const shown=v==='■'?(i===0 && roll.registerGlyph || '·'):v;
      return '<b'+(i===0?' class="fresh"':'')+'>'+escapeHtml(shown||'　')+'</b>';
    }).join('')+'</div>';
    const message='<p>'+escapeHtml(result.notice)+'</p><p class="evidenceBack">'+escapeHtml(note||MYSTERY.rollLead(roll,false))+'</p>';
    const content=register?'<div class="registerNote">'+message+'</div>':message;
    modal('inspect',title,'<div class="evidenceLine">'+line+'</div>'+slip+content+
      '<div class="row"><button data-do="close">'+(inspected==='looseThread'?'일어서기':'내려놓기')+'</button>'+(game.book===seat?'<button data-do="openNotes">수첩 보기</button>':'')+'</div>',
      register && registerAge()<2530?'evidence followingPencil':'evidence');
    if(inspected==='looseThread')threadSound(game.mystery.ragSpot);
  }
  function registerAge(){
    const at=game.mystery.roll.registerAt;
    if(!session)return performance.now()-registerStart;
    return at==null?Infinity:Math.max(0,gameTime(performance.now())-at);
  }
  function closeUp(){
    if(tagStudy)return tagCamera();
    const spot=WORLD.spots[inspected],small=innerWidth<=680;
    const cropX=small?1:.61,cropY=small?(inspected==='loanCard'?.46:deck&&innerHeight<=700?.44:.54):1;
    if(inspected==='hallClock')return clockCamera(spot,cropX,cropY);
    if(inspected==='looseThread'){
      const d=Math.max(.425,.34*innerHeight*cropY/(innerWidth*cropX)),tilt=1.31;
      return {floor:1,x:spot.targetX,z:spot.targetZ+d*Math.cos(tilt),eyeHeight:spot.targetY+d*Math.sin(tilt),
        yaw:Math.PI,pitch:-tilt,lamp:camera.lamp,cropX,cropY};
    }
    if(inspected==='pullNote' && inspectedPull){
      const {x,z,y,face,side}=inspectedPull;
      const d=Math.max(.36,.477*innerHeight*cropY/(innerWidth*cropX));
      return {floor:2,x:x+side*face*.185,z:z+face*d,eyeHeight:y+.018,
        yaw:face===1?Math.PI:0,pitch:-.117,lamp:camera.lamp,cropX,cropY,pullNote:true};
    }
    if(study){
      const {tilt,turn,sheet}=study;
      if(inspected==='sealPair'){
        const fit=paperPose(),spread=fit.gap/.056;
        const aspect=innerHeight*cropY/(innerWidth*cropX);
        const d=(.40+.091*spread)*Math.max(1,1.04*aspect);
        const u=-.05+.019*spread;
        return {floor:1,x:u*Math.cos(turn),z:d*Math.cos(tilt)-u*Math.sin(turn),eyeHeight:.008+d*Math.sin(tilt),
          yaw:Math.PI,pitch:-tilt,lamp:false,cropX,cropY,study:inspected,turn,flip:study.flip,sealFit:fit};
      }
      if(inspected==='wetTrace'){
        const age=performance.now()-(study.printAt??-Infinity);
        if(age>=5000)study.printAt=null;
        const d=(study.zoom?.164:.39)*Math.max(1,innerHeight*cropY/(innerWidth*cropX));
        const u=study.zoom?0:.013,v=study.zoom?.109:0,c=Math.cos(turn),s=Math.sin(turn);
        return {floor:1,x:u*c+v*s,z:v*c-u*s+d*Math.cos(tilt),eyeHeight:.013+d*Math.sin(tilt),
          yaw:Math.PI,pitch:-tilt,lamp:false,cropX,cropY,study:inspected,turn,traceElapsed:Math.min(age,5000)};
      }
      if(inspected==='stallKey'){
        // Track the offset leather label around the key shaft, on either side.
        const {face,zoom}=keyViewProgress(),angle=face*Math.PI;
        const ca=Math.cos(angle),sa=Math.sin(angle),c=Math.cos(turn),s=Math.sin(turn);
        const u=-.027-.112*zoom,v=zoom*(-.009*ca-.005*sa);
        const h=.011+.039*sa+zoom*(.001+.009*sa-.005*ca);
        const d=(.282-.185*zoom)*Math.max(1,innerHeight*cropY/(innerWidth*cropX));
        const t=Math.max(tilt,.87*zoom);
        return {floor:1,x:u*c+v*s,z:v*c-u*s+d*Math.cos(t),eyeHeight:h+d*Math.sin(t),
          yaw:Math.PI,pitch:-t,lamp:false,cropX,cropY,study:inspected,turn,flip:study.flip,keyAngle:angle};
      }
      const cardiac=inspected==='heart'||study.fitting;
      const size=sheet?.426:inspected==='chestPin'?.227:inspected==='rollShoes'?.40:study.fitting?.181:cardiac?.225:.32;
      const dt=performance.now()-(study.shockAt??-Infinity);
      const shudder=dt>=0 && dt<450?.006*Math.sin(dt*.06)*Math.exp(-dt/135):0;
      const d=(size+shudder)*Math.max(1,innerHeight*cropY/(innerWidth*cropX));
      const h=sheet?.006:cardiac?.072:.036;
      return {floor:1,x:0,z:d*Math.cos(tilt),eyeHeight:h+d*Math.sin(tilt),
        yaw:Math.PI,pitch:-tilt,lamp:false,cropX,cropY,study:inspected,turn,flip:study.flip,compare:study.compare,
        notch:cardiac?RULES.pinMark(game):undefined,pinTurn:study.fitting?pinPosition():null};
    }
    if(deck){
      const r=game.mystery.roll.tape,ms=performance.now()-deck.started;
      tapeHint(ms);
      const knocking=r?.motion==='play' && [12,13].includes(r.track);
      const beat=knocking && ((ms>=1510 && ms<1670)||(ms>=1940 && ms<2100));
      const impulse=beat?.0027*Math.cos(ms*.089):0;
      const tilt=1.215,angle=Math.PI+.09,d=Math.max(.287,.31*innerHeight*cropY/(innerWidth*cropX));
      const reach=d*Math.cos(tilt);
      dlg.classList.toggle('deskKnock',Boolean(beat));
      return {floor:1,x:spot.targetX+reach*Math.sin(angle),z:spot.targetZ+reach*Math.cos(angle),
        eyeHeight:spot.targetY+d*Math.sin(tilt)+impulse,yaw:angle+Math.PI,pitch:-tilt,lamp:camera.lamp,
        cropX,cropY,deckRange:d,tapeElapsed:ms};
    }
    if(inspected==='rollBook'){
      const registerElapsed=registerAge();
      dlg.classList.toggle('followingPencil',registerElapsed<2530);
      const angle=-.13,tilt=1.36,d=Math.max(.211,.233*innerHeight*cropY/(innerWidth*cropX));
      const reach=d*Math.cos(tilt),u=.015,c=Math.cos(angle),s=Math.sin(angle);
      return {floor:1,x:spot.targetX+reach*s+u*c,z:spot.targetZ+reach*c-u*s,
        eyeHeight:.872+d*Math.sin(tilt),yaw:angle+Math.PI,pitch:-tilt,lamp:camera.lamp,cropX,cropY,
        registerElapsed};
    }
    const angle=-.12;
    const d=Math.max(.335,.365*innerHeight*cropY/(innerWidth*cropX));
    const tilt=inspected==='deskMemo'||inspected==='broadcastLog'?1.31:1.075;
    const reach=d*Math.cos(tilt);
    return {floor:spot.floor,x:spot.targetX+reach*Math.sin(angle),z:spot.targetZ+reach*Math.cos(angle),
      eyeHeight:spot.targetY+d*Math.sin(tilt),yaw:angle+Math.PI,pitch:-tilt,lamp:camera.lamp,cropX,cropY};
  }
  function rollDialog(){
    const letters=game.mystery.roll.letters;
    const choices=letters.map((letter,i)=>'<button data-syllable="'+i+'" aria-label="'+(i+1)+'번　'+
      escapeHtml(letter)+'"><span>'+(i+1)+'</span></button>').join('');
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('roll','마지막 출석','<div class="rollNo">제 13 번</div>'+
      '<output id="spoken" aria-live="polite"></output><div class="rollKeys">'+choices+'</div>'+
      '<div class="rollFoot"><p id="rollLine" aria-live="polite"></p><div class="rollActions" id="rollActions">'+
      '<button id="undoName" data-do="undoName">지우기</button>'+
      '<button id="callName" data-do="callName">이름 부르기</button></div></div>','rollDialog');
    calling={spoken:[],pending:false,outcome:'',view:null};
    fitRoll();paintCall();
  }
  function fitRoll(){
    const {camera:glass,buttons}=WORLD.rollView(innerWidth,innerHeight);
    calling.view=glass;
    dlg.querySelectorAll('[data-syllable]').forEach((b,i)=>{
      const {x,y,size}=buttons[i];
      Object.assign(b.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});
    });
  }
  function paintCall(){
    const {spoken,pending:sent,outcome}=calling,r=game.mystery.roll;
    const answer=spoken.map(i=>r.letters[i]).join('');
    setText($('spoken'),answer.padEnd(3,'□').split('').join('　'));
    setText($('rollLine'),outcome==='released'?'「네.」　13번 '+r.letters.join('')+', 출석.':
      outcome==='retry'?MYSTERY.rollRetry:sent?'대답을 기다린다…':
      spoken.length===3?'세 글자가 거울에 번졌다. 이대로 부를까?':'명찰에 번진 화살표… 거울 위 글자도 그쪽부터 짚어 볼까?');
    dlg.classList.toggle('answering',Boolean(outcome));
    dlg.classList.toggle('rejected',outcome==='retry');
    $('rollActions').hidden=Boolean(outcome);
    for(const b of dlg.querySelectorAll('[data-syllable]'))b.disabled=sent||Boolean(outcome)||spoken.includes(+b.dataset.syllable);
    $('undoName').disabled=sent||!spoken.length;
    $('callName').disabled=sent||spoken.length!==3;
    calling.view.rollInk={letters:r.letters,order:spoken};
  }
  function typeName(index){
    if(!calling||calling.pending||calling.outcome)return;
    const {spoken}=calling;
    if(index===-1)spoken.pop();
    else if(!spoken.includes(index) && Number.isInteger(index) && index>=0 && index<3)spoken.push(index);
    paintCall();
  }
  function callName(){
    if(!calling||calling.pending||calling.outcome||calling.spoken.length!==3||pending.length>=10)return;
    calling.pending=true;paintCall();
    command('call:'+calling.spoken.map(i=>game.mystery.roll.letters[i]).join(''));
  }
  // The clock keeps running while the mirror answers. Derive the result
  // from shared state so a lost response cannot skip the hand or the scare.
  function refreshCall(action,teleported){
    const r=game.mystery.roll;
    if(teleported || game.book!==seat || !RULES.canInspect(game,own(),'rollMirror')){
      closePanel(false);return;
    }
    if(calling.outcome){
      if(game.tickAt>=calling.until){
        const done=calling.outcome==='released';
        closePanel(false);
        if(done)toast('현관에서 실내화 한 켤레가 사라졌다.');
      }
      return;
    }
    if(r.released||r.retryAt>game.tickAt){
      calling.outcome=r.released?'released':'retry';
      calling.until=r.released?r.releasedAt+2850:r.retryAt;
      paintCall();
    }else if(action.startsWith('call:') || !MYSTERY.rollReady(game,own())){
      closePanel(false);toast('거울이 흐려졌다. 불빛을 끄고 유리를 바라보자.');
    }
  }
  function timeLeft(until,now=session?game.tickAt:soloClock){
    const seconds=Math.max(0,Math.ceil((until-now)/1000));
    return Math.floor(seconds/60)+'분 '+String(seconds%60).padStart(2,'0')+'초';
  }
  // The camera moves only for the close-up. Keep the player's real pose for
  // proximity, co-op, and the return to the room. Exclude the ebony caps.
  function fitKeyboard(){
    instrument=WORLD.keyView(Math.max(1,innerWidth),Math.max(1,innerHeight));
    dlg.querySelectorAll('[data-note]').forEach((button,i)=>{
      const {polygon,cx,cy,step}=instrument.buttons[i];
      const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
      const l=Math.min(...xs),t=Math.min(...ys);
      Object.assign(button.style,{left:l+'px',top:t+'px',width:Math.max(...xs)-l+'px',height:Math.max(...ys)-t+'px',
        clipPath:'polygon('+polygon.map(([x,y])=>(x-l)+'px '+(y-t)+'px').join(',')+')'});
      Object.assign(button.firstElementChild.style,{left:cx-l+'px',top:cy-t+'px',fontSize:Math.min(26,Math.max(13,step*.35))+'px'});
      button.onpointerenter=button.onfocus=()=>{if(instrument)instrument.camera.hover=i;};
      button.onpointerleave=button.onblur=()=>{if(instrument?.camera.hover===i)delete instrument.camera.hover;};
    });
  }
  // Passing a single mark never plays a key or opens the reader's full score.
  function duetCue(){
    if(!game || game.mode!=='coop' || game.day!==2 || peerAway || netFail)return null;
    return RULES.duet(game,seat);
  }
  function showCue(id,role){
    const button=$(id);
    if(!button)return;
    const d=duetCue();
    button.hidden=!d || d.role!==role || id==='handCue' && Boolean(panel);
    if(button.hidden){
      if(button.cueKey){button.textContent='';button.cueKey='';}
      return;
    }
    const reader=role==='reader',locked=d.sent || !reader && d.asked;
    const stamp=[d.index,d.note,d.sent,d.asked,role].join(':');
    if(button.cueKey===stamp)return;
    button.cueKey=stamp;
    button.disabled=locked;
    button.setAttribute('data-state',d.sent?'sent':d.asked?'asked':'ready');
    const label=['첫째','둘째','셋째'][d.index]+' 음';
    const call=d.sent?(reader?'전했다':'동료의 답장'):reader?(d.asked?'동료가 묻는다':'수첩에 적힌 음'):
      d.asked?'답을 기다리는 중':'수첩을 든 동료에게';
    const verb=locked?'':reader?'전하기':'묻기';
    button.setAttribute('aria-label',call+' · '+label+' '+d.note+' '+verb);
    button.innerHTML='<span class="duetLetter">'+escapeHtml(d.note||'？')+'</span><span><small>'+call+
      '</small><strong>'+label+(verb?' '+verb:'')+'</strong></span>'+(locked?'':'<kbd>Q</kbd>');
  }
  function passNote(){
    const d=duetCue();
    if(!d || d.sent || (d.role==='reader' ? panel && panel!=='journal' : panel!=='piano' || d.asked))return;
    const action='cue:'+(d.role==='reader'?'send':'ask')+':'+d.index;
    if(!pending.includes(action) && retryPacket?.action!==action)command(action);
  }
  function piano(){
    clearTimeout(toastTimer);$('toast').textContent='';
    const keyboard=Object.keys(noteHz).map((n,i)=>'<button data-note="'+n+'" aria-label="'+n+', 숫자 '+(i+1)+'"><span>'+n+'<small>'+(i+1)+'</small></span></button>').join('');
    const score='<div id="fold" hidden><button id="consult" data-do="score" aria-controls="foundNotes" aria-expanded="false">악보 펼치기</button><span id="foundNotes" hidden></span></div>';
    const keys='<div class="playingKeys" role="group" aria-label="흰건반 일곱 개">'+keyboard+'</div>';
    const foot='<div class="keyFooter"><p id="pianoInfo" aria-live="polite"></p><button class="primary" id="affix" data-do="affix">뚜껑에 부적 펼치기</button></div>';
    const call='<button type="button" id="keyCue" class="duetMark" data-do="cue" aria-live="polite" hidden></button>';
    modal('piano','음악실 피아노','<div id="keyTimer"></div>'+call+keys+foot,'keyboardDialog',score);
    fitKeyboard();
    pianoStatus();
  }
  function fuseClick(){
    // The keyboard footer already announces the fuse. Leave the score clear.
    clearTimeout(toastTimer);$('toast').textContent='';
    if(!sound || document.hidden || audioCtx?.state!=='running' || !audioCtx.createBufferSource)return;
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=switchClip(false);gain.gain.value=.28;
    connectShot(source,gain);source.start();
  }
  function pianoHint(m,c){
    if(RULES.shadowInside(m))return '그림자가 문턱을 넘었다. 건반 옆까지 발소리가 들린다.';
    if(c.chalkNotes.length<2)return '앞의 두 칸에 하얀 분필 가루가 묻었다. 창가 쪽 칠판에도 이런 자국이 있었던가.';
    if(!c.mirrorNote)return c.mirrorRead?'마지막 한 칸은 물기에 번졌다. 어제 수도를 틀자 김이 서리던 화장실 거울이 떠오른다.':
      c.deskRead?'마지막 한 칸은 물기에 번졌다. 서윤이가 쪽지에 적은 화장실 거울이 떠오른다.':
      '마지막 한 칸만 물기에 번졌다. 칠판에 그려진 수도꼭지 아래 뭐가 있었더라.';
    if((session?game.tickAt:soloClock)<m.hushUntil)return '문고리를 돌린 순간, 소리가 뚝 끊겼다. 첫 음이 다시 울릴까.';
    if(RULES.supportsPianist(m,seat)){
      if(!game.book)return '건반은 잠잠한데 악보가 없다. 수첩을 찾아야 다시 읽을 수 있을 텐데.';
      if(game.book!==seat){
        const cue=duetCue();
        if(cue?.sent)return '답장이 왔다. 이 음은 어느 건반이었지?';
        if(cue?.asked)return '답을 적고 있을까. 아직 종이가 비어 있다.';
        return '건반이 잠잠하다. 수첩을 든 친구에게 한 음씩 물어볼까.';
      }
      return '건반의 떨림이 멎었다. 수첩에 이어 둔 세 음을 차례로 짚어 볼까.';
    }
    if(game.practice)return '메트로놈의 추를 멈춰 두면 건반의 떨림이 가라앉습니다.';
    if(game.mode!=='coop')return '창가의 추가 흔들릴 때마다 건반이 떨린다.';
    if(peerAway)return '동료의 기척이 끊겼다. 건반이 다시 떨린다.';
    return '짝이 창가의 추를 붙잡거나 '+(m.door==='musicRearDoor'?'뒷문':'앞문')+' 너머의 얼굴을 비춰 주면 떨림이 멎을까.';
  }
  function openLid(){
    const m=game.music;
    if(m.progress===3 && !m.sealed && m.startedAt && game.mystery.sealFit){
      showStudy(MYSTERY.sealRecord(game),'piano');return;
    }
    if(m.progress!==3 || m.sealed || !m.startedAt || MYSTERY.missingSeal(game))return;
    const buttons=WORLD.lid.names.map((name,i)=>'<button data-stamp="'+i+'" aria-label="'+name+' 인장, 숫자 '+(i+1)+'"><span>'+(i+1)+'　'+name+'</span></button>').join('');
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('sealing','피아노 봉인','<div id="keyTimer"></div><div class="stampHits" role="group" aria-label="황동 인장">'+buttons+
      '</div><div class="keyFooter"><p id="sealHint" aria-live="polite"></p></div>','keyboardDialog sealDialog',
      '<button id="flipLid" data-do="flipLid"></button>');
    fitLid();
  }
  function fitLid(back=false){
    instrument=WORLD.lidView(Math.max(1,innerWidth),Math.max(1,innerHeight),back);
    for(const b of dlg.querySelectorAll('[data-stamp]')){
      const {x,y,size}=instrument.buttons[+b.dataset.stamp];
      b.hidden=back;
      Object.assign(b.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});
    }
    setText($('flipLid'),(back?'앞면 보기':'뒷면 보기')+'　N');
    stampStatus();
  }
  function stampStatus(){
    const m=game.music;
    if(m.sealed || !m.startedAt || m.progress!==3){closePanel(false);return;}
    setText($('keyTimer'),'인장 '+(m.imprints||0)+'/3　·　4회차 끝까지 '+timeLeft(RULES.finalDeadline(m)));
    sealBackText('sealHint',instrument.camera.back,
      m.lastStamp?.ok===false?'먹물이 번져 버렸다. 부적 뒷면의 첫 그림부터 다시 짚어 봐야겠다.':
      m.imprints?WORLD.lid.names[m.lastStamp.index]+' 무늬가 찍혔다. 다음 무늬는 뭐였지?':'부적 뒷면에 나란히 그려진 무늬들. 인장을 찍는 차례일까?');
  }
  function pressStamp(index){
    if(panel!=='sealing' || instrument.camera.back)return;
    command('seal:'+(game.music.imprints||0)+':'+index);
  }
  function pianoStatus(){
    if(panel==='sealing'){stampStatus();return;}
    if(panel!=='piano'||!$('pianoInfo'))return;
    const m=game.music;
    const missing=MYSTERY.missingSeal(game);
    const status=m.progress===3?'시계는 아직 간다. '+(missing||'두 조각의 먹선이 이어졌다.'):pianoHint(m,game.mystery);
    const score=RULES.scoreLine(game,seat);
    showCue('keyCue','player');
    $('fold').hidden=!score || m.progress===3;
    if($('fold').hidden)$('foundNotes').hidden=true;
    const open=!$('foundNotes').hidden;
    setText($('foundNotes'),open?score:'');
    setText($('consult'),open?'악보 접기':'악보 펼치기');
    $('consult').setAttribute('aria-expanded',String(open));
    const limit=m.due?'　·　4회차 끝까지 '+timeLeft(RULES.finalDeadline(m)):'';
    setText($('keyTimer'),'연주 '+m.round+'/4　·　건반 '+m.progress+'/3'+limit);
    const pa=game.mystery.pa;
    const quiet=pa?.mask===0 && m.progress<3;
    const used=quiet && pa.usedAt!=null && (session?game.tickAt:soloClock)-pa.usedAt<3150;
    setText($('pianoInfo'),used?'딸깍. 틀린 음이 스피커 앞에서 끊겼다. 다음엔 숨길 수 없다.':
      quiet && pa.usedAt==null?'[방송 차단 중] '+status:status);
    setText($('affix'),game.mystery.sealFit?'부적 두 조각 맞추기':'뚜껑에 부적 펼치기');
    $('affix').hidden=$('affix').disabled=m.progress!==3 || (Boolean(missing) && !game.mystery.sealFit);
    for(const b of dlg.querySelectorAll('[data-note]'))b.disabled=m.progress===3;
  }
  function keyNote(n){
    if(game.music.progress>=3)return;
    wakeAudio();tone(noteHz[n],.10,.72,0,'triangle');tone(noteHz[n]*2.006,.018,.32);
    command('note:'+n);pianoStatus();
  }
  function showReflection(open,more=false){
    // This is a local disclosure, never an entry in the save or a peer event.
    const thought=open?RULES.reflection(game,seat):'';
    const detail=thought && more?RULES.reflection(game,seat,true):'';
    $('thoughtSheet').hidden=$('question').hidden=!thought;
    setText($('question'),thought);
    $('reflect').setAttribute('aria-expanded',String(!!thought));
    setText($('reflect'),thought?'생각 접기':'생각 정리');
    $('reflectMore').hidden=!thought;
    $('reflectMore').setAttribute('aria-expanded',String(!!detail));
    setText($('reflectMore'),detail?'덧붙인 생각 접기':'조금 더 떠올려 보기');
    $('thoughtDetail').hidden=!detail;
    setText($('thoughtDetail'),detail);
  }
  // Keep pencil marks local. Never repair a missing entry from another
  // player's client or reveal the contents of an unread page.
  let pencil=[];
  function drawComparison(previous){
    const fold=$('comparison'),list=$('recordChoices'),quotes=$('recordPair');
    const {pages,selected,thought}=MYSTERY.compareRecords(game,seat,pencil);
    pencil=pencil.filter(key=>selected.some(entry=>entry.key===key));
    // Keep an active drag intact across HUD updates. Never build artwork
    // for a pair the current reader can no longer see.
    const sheet=$('rubSheet');
    const pair=selected.length===2?selected.map(p=>p.key).sort().join('-'):'';
    if(sheet.pair!==pair){
      sheet.pair=pair;
      sheet.innerHTML='';
      sheet.hidden=!pair || !RUBBING.has(pair);
      sheet.marks=null;
      if(!sheet.hidden){
        sheet.marks=previous?.pair===pair?previous.marks:new Set();
        RUBBING.sheet(pair,sheet,sheet.marks);
      }
    }
    fold.hidden=pages.length<2;
    if(fold.hidden){
      fold.open=false;list.innerHTML='';quotes.innerHTML='';list.keysRead='';
      setText($('pencilThought'),'');pencil=[];return;
    }
    const order=pages.map(p=>p.key).join('.');
    if(list.keysRead!==order){
      list.keysRead=order;
      list.innerHTML=pages.map(p=>'<button type="button" data-clue="'+p.key+'">'+escapeHtml(p.title)+'</button>').join('');
    }
    const linked=pages.filter(row=>row.linked).map(row=>row.key);
    for(const button of list.querySelectorAll('[data-clue]')){
      const match=linked.includes(button.dataset.clue);
      button.classList.toggle('pencilLink',match);
      button.setAttribute('aria-label',button.textContent+(match?' · 연필 자국':''));
      button.setAttribute('aria-pressed',String(pencil.includes(button.dataset.clue)));
    }
    const lines=selected.map(p=>'<p><b>'+escapeHtml(p.title)+'</b> '+escapeHtml(p.text)+'</p>').join('');
    if(quotes.pairText!==lines){quotes.innerHTML=lines;quotes.pairText=lines;}
    setText($('pencilThought'),thought||(linked.length?'같은 자국이 남은 제목에 연필로 밑줄을 그었다.':
      selected.length?'아직 맞닿는 흔적을 찾지 못했다.':'기록 두 개를 골라 같은 흔적을 찾아보세요.'));
    $('erasePair').hidden=!selected.length;
  }
  function pickRecord(key){
    if(panel!=='journal')return;
    if(!key)pencil=[];
    else if(pencil.includes(key))pencil=pencil.filter(k=>k!==key);
    else pencil=[...pencil.slice(-1),key];
    drawComparison();
  }
  // This page has its own clock. It cannot restart the basin scene or send
  // input to the stall, and inspecting it does not advance a solo save.
  let glassPage=null;
  const tracingEnd=5000;
  function clearGlassPage(){
    if(!glassPage)return;
    const paper=glassPage.paper;
    glassPage=null;paper.ontoggle=null;paper.open=false;paper.hidden=true;paper.innerHTML='';
  }
  function paintGlassPage(){
    const state=glassPage;
    if(!state)return;
    const {paper,ms}=state;
    const frame=MYSTERY.mirrorMemory(game,seat,ms);
    if(!frame){clearGlassPage();return;}
    const {knocks,replies,strike}=frame;
    paper.setAttribute('data-taps',knocks);
    paper.setAttribute('data-pairs',replies);
    paper.style.setProperty('--hit',state.reduced?'0':strike.toFixed(2));
    const line=['김이 찬 거울. 이쪽에서 손 하나가 올라온다.','똑.','똑, 똑.','똑, 똑, 똑. 손이 멎었다.'][knocks];
    const call=!replies?line:replies===1?'…톡. 반대편에 작은 손이 찍혔다.':'…톡, 톡. 손을 뗀 뒤에야 대답이 왔다.';
    setText($('glassCaption'),call);
    const seek=$('glassSeek');
    seek.value=String(ms);
    seek.setAttribute('aria-valuetext',replies?line+' '+call:line);
    setText($('playGlass'),state.playing?'잠시 멈춤':ms>=tracingEnd?'다시 보기':'이어 보기');
  }
  function flipGlassPage(){
    if(!glassPage?.paper.open || panel!=='journal')return;
    const state=glassPage;
    if(state.ms>=tracingEnd)state.ms=0;
    state.playing=!state.playing;
    state.last=performance.now();
    paintGlassPage();
  }
  function advanceGlassPage(t){
    const state=glassPage;
    if(!state?.playing || !state.paper.open)return;
    if(state.archived && !$('past').open){state.playing=false;paintGlassPage();return;}
    if(state.last==null){state.last=t;return;}
    const delta=t-state.last;
    if(delta<40)return;
    state.ms=Math.min(tracingEnd,state.ms+delta);
    state.last=t;
    if(state.ms===tracingEnd)state.playing=false;
    paintGlassPage();
  }
  function glassRecord(){
    if(!MYSTERY.mirrorMemory(game,seat)){clearGlassPage();return;}
    const paper=$('glassMemo');
    if(!glassPage){
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const state=glassPage={paper,reduced,ms:reduced?tracingEnd:0,playing:false,last:null,archived:false};
      paper.innerHTML=RUBBING.glass();
      paper.hidden=false;
      paper.ontoggle=()=>{
        if(glassPage!==state)return;
        state.playing=paper.open && state.ms===0 && !reduced;
        state.last=performance.now();
        paintGlassPage();
      };
      $('glassSeek').oninput=event=>{
        if(glassPage!==state)return;
        state.playing=false;
        state.ms=Number(event.target.value);
        paintGlassPage();
      };
      paintGlassPage();
    }
    if(!glassPage.archived && game.mystery.keyTaken){
      glassPage.archived=true;
      $('past').appendChild(paper);
    }
  }
  function journalText(previous){
    const {current:notes,optional,archive}=RULES.journalPages(game,seat);
    drawComparison(previous);
    showCue('pageCue','reader');
    $('extraCase').hidden=!optional;
    $('shoeStudy').hidden=!optional || !game.mystery.roll.shoes || game.mystery.roll.released;
    $('traceStudy').hidden=!optional || game.book!==seat || !MYSTERY.traceRecord(game);
    if(!optional)$('extraCase').open=false;
    setText($('extraText'),optional||'');
    if(optional)setText($('extraTitle'),'별지　13번의 이름　'+game.mystery.roll.letters.filter(Boolean).length+' / 3');
    const question=RULES.reflection(game,seat);
    if(!$('question').hidden){
      if($('journalText').textContent!==notes || $('question').textContent!==question)showReflection(false);
      else if(!$('thoughtDetail').hidden && $('thoughtDetail').textContent!==RULES.reflection(game,seat,true))
        showReflection(true);
    }
    lastPage=game.book===seat?RULES.notes(game,seat):'';
    $('past').hidden=!archive;
    if(!archive)$('past').open=false;
    setText($('oldEntries'),archive);
    glassRecord();
    $('bookBtn').classList.toggle('newPage',false);
    $('reflect').hidden=!question;
    setText($('journalText'),notes);
    const collected=$('collected'),items=MYSTERY.evidence(game,seat);
    collected.hidden=!items.length;
    const buttons=items.map(i=>'<button data-item="'+i.key+'">'+escapeHtml(i.title)+'</button>').join('');
    if(collected.innerHTML!==buttons)collected.innerHTML=buttons;
    const {sealLeft,sealRight}=game.mystery;
    const rubbing=$('sealRubbing');
    rubbing.hidden=game.day!==2 || game.book!==seat || !(sealLeft || sealRight);
    if(!rubbing.hidden){
      $('leftScrap').hidden=!sealLeft;
      $('rightScrap').hidden=!sealRight;
      rubbing.classList.toggle('apart',Boolean(game.mystery.sealFit));
      rubbing.setAttribute('aria-label',game.mystery.sealFit?'붉은 인장이 어긋난 부적':sealLeft && sealRight?'양쪽 조각의 붉은 인장이 이어진 부적':sealLeft?'부적의 왼쪽 절반':'부적의 오른쪽 절반');
    }
    $('giveBook').hidden=game.mode==='solo' || game.book!==seat;
  }
  let readingPlace=null;
  function fieldTab(map){
    return '<button class="fieldTab" data-do="'+(map?'fieldMap':'fieldNotes')+'" aria-keyshortcuts="'+(map?'M':'N')+'">'+
      '<kbd>'+(map?'M':'N')+'</kbd> '+(map?'배치도':'수첩')+'</button>';
  }
  function journal(){
    if(!game)return;
    const back=panel==='map' && readingPlace;
    readingPlace=null;
    pencil=back && back.book===game.book && back.day===game.day?back.pencil:[];
    clearTimeout(toastTimer);$('toast').textContent='';
    const reflect='<button id="reflect" data-do="reflect" aria-expanded="false" aria-controls="thoughtSheet" hidden>생각 정리</button>';
    const question='<button type="button" id="pageCue" class="duetMark" data-do="cue" aria-live="polite" hidden></button>'+
      '<section id="thoughtSheet" aria-label="생각 정리" hidden><div id="question" role="status" hidden></div>'+
      '<button type="button" id="reflectMore" data-do="reflectMore" aria-expanded="false" aria-controls="thoughtDetail" hidden></button>'+
      '<div id="thoughtDetail" role="status" hidden></div></section>';
    const past='<details id="past" hidden><summary>접어 둔 기록</summary><div id="oldEntries" class="noteBody"></div></details>';
    const scraps='<div id="sealRubbing" class="sealRubbing" role="img" hidden><i id="leftScrap" aria-hidden="true"></i><i id="rightScrap" aria-hidden="true"></i></div>';
    const extra='<details id="extraCase" hidden><summary id="extraTitle"></summary><div id="extraText" class="noteBody"></div><button id="traceStudy" data-item="wetTrace" hidden>발자국 다시 보기</button><button id="shoeStudy" data-item="rollShoes" hidden>실내화 다시 보기</button></details>';
    const tray='<div id="collected" role="group" aria-label="수집한 물건 자세히 보기" hidden></div>';
    const compare='<details id="comparison" hidden><summary>단서 대조</summary>'+
      '<div id="recordChoices" role="group" aria-label="대조할 기록 두 개"></div>'+
      '<div id="recordPair"></div><p id="pencilThought" role="status"></p><div id="rubSheet" hidden></div>'+
      '<button id="erasePair" data-do="erasePair" hidden>선택 지우기</button></details>'+
      '<details id="glassMemo" hidden></details>';
    modal('journal','괴담 수첩',question+tray+compare+scraps+'<div class="noteBody" id="journalText" aria-live="polite"></div>'+extra+past+'<div class="row"><button id="giveBook" data-do="give">곁의 동료에게 건네기</button></div>','notebook',(game.practice?'':fieldTab(true))+reflect);
    dlg.scrollTop=0;
    showReflection(false);
    journalText(back && back.book===game.book && back.day===game.day?back.rubbing:null);
    if(back && back.book===game.book && back.day===game.day){
      if(back.question && back.question===RULES.reflection(game,seat) && back.notes===$('journalText').textContent){
        showReflection(true,Boolean(back.detail && back.detail===RULES.reflection(game,seat,true)));
      }
      $('past').open=back.past;
      $('extraCase').open=back.extra;
      $('comparison').open=back.compare && !$('comparison').hidden;
      if(glassPage && back.glass){
        glassPage.ms=back.glass.ms;
        glassPage.paper.open=back.glass.open;
        paintGlassPage();
      }
      dlg.scrollTop=back.y;
    }
  }
  function pause(){
    if(!game||game.phase!=='active'||shroud)return;
    flushSolo();
    const status=session?'방 코드 <strong>'+escapeHtml(session.code)+'</strong> · 동료의 탐사는 계속됩니다.':
      game.practice?'음악실 연습은 탐사 기록에 저장되지 않습니다.':saveStatus;
    const looking=matchMedia('(pointer:coarse)').matches?
      '앞으로 걷다가 손가락을 더 위로 밀면 달립니다. 왼손으로 방향키를 밀고 오른손으로 화면을 돌려 보세요.':
      'WASD 이동 · Shift 달리기 · 마우스 또는 화면 드래그로 시점 조절<br>← → 좌우 보기 · I 위 보기 · K 아래 보기 · Home 정면 보기<br>E 조사 · F 손전등 · N 수첩 · M 배치도';
    modal('pause','탐사 메뉴','<p>'+status+'</p><p>'+looking+'</p><p>방 안에서 문 옆 스위치를 보고 조사하면 형광등을 켜거나 끌 수 있습니다.</p><div class="row"><button class="primary" data-do="close">계속 탐사</button><button data-do="home">제목 화면으로</button></div>');
  }
  function castHud(clock){
    const cue=$('castCue'),m=game.science;
    const still=m.watched && m.stoppedAt!=null && clock-m.stoppedAt<1300;
    const urgent=m.due && clock>=m.due-4000;
    const contact=m.strikeAt!=null && clock>=m.strikeAt-2200;
    const step=m.stepAt!=null && clock>=m.stepAt && clock-m.stepAt<730;
    const moving=m.due && (step||urgent||m.strikeAt!=null && clock>=m.due-10000);
    cue.hidden=Boolean(panel||own().trapped||game.day!==1||m.sealed||(!still&&!moving)||
      WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='science');
    if(cue.hidden)return;
    const angle=Math.atan2(m.x-camera.x,m.z-camera.z)-camera.yaw;
    const side=Math.cos(angle)<-.72?'back':Math.sin(angle)>.54?'left':Math.sin(angle)<-.54?'right':'front';
    const where={left:'왼쪽에서',right:'오른쪽에서',front:'앞쪽에서',back:'등 뒤에서'}[side];
    const partner=m.pursuing && m.pursuing!==seat;
    cue.setAttribute('data-side',side);
    cue.setAttribute('data-state',still?'still':urgent?'danger':'moving');
    setText($('castSound'),still?'빛이 닿자 유리눈이 멎었다.':
      partner && urgent?'동료를 노리고 있다. 모형의 얼굴을 비춰!':
      contact?(side==='back'?'등 뒤다. 돌아서서 손전등을 비춰!':'닿을 것 같다. 손전등으로 얼굴을 비춰!'):
      urgent?where+' 긁는 소리가 커진다. 얼굴을 비춰!':
      m.strikeAt?where+' 플라스틱이 삐걱거린다.':'달각. '+where+' 무언가 끌린다.');
  }
  function passingHud(clock){
    if(panel || own().trapped || !game.afterSteps || WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='corridor'+camera.floor)return;
    const pace=RULES.followingPace(game,seat,clock);
    const trail=RULES.followingSteps(game,camera.floor,clock);
    if(!pace && (!trail || clock-trail.at>5900 || game.mystery.roll.traceAt>=trail.at))return;
    const dx=pace?pace.dx:trail.x+trail.side*(13-trail.count)*.53-camera.x;
    const dz=pace?pace.dz:trail.z+trail.side*(trail.count%2?.096:-.096)-camera.z;
    if(Math.hypot(dx,dz)>7)return;
    const angle=Math.atan2(dx,dz)-camera.yaw;
    const side=Math.cos(angle)<-.72?'back':Math.sin(angle)>.54?'left':Math.sin(angle)<-.54?'right':'front';
    const cue=$('castCue');
    cue.hidden=false;
    cue.setAttribute('data-state','passing');
    cue.setAttribute('data-side',side);
    const owner=trail?.owner===seat;
    const note=pace?'한 걸음마다 젖은 소리가 한 번 더 난다.':
      trail.count<10 && owner?'난 멈췄는데.':!trail.settled?'찰박, 찰박. 누가 옆을 지나간다.':
      game.mystery.roll.trace?'종이 울리던 날과 똑같은 자국이다.':'마지막 한 발만 마르지 않는다.';
    setText($('castSound'),note);
  }
  // Consult the player's position, never the close-up camera. A reader in
  // a safe room can hear the bell while someone else is already being chased.
  function readingWarning(clock,phase){
    const strip=$('readingBell');
    const reader=own();
    if(game.phase!=='active' || reader.trapped || !panel ||
       !(panel==='glass' || session && ['inspect','map','journal','pause'].includes(panel))){
      strip.hidden=true;return;
    }
    function show(state,detail,call){
      strip.hidden=false;
      strip.setAttribute('data-phase',state);
      // Only the call is an alert. Updating the clock must not speak every second.
      setText($('readingTime'),detail);
      setText($('readingCall'),call);
    }
    if(session && netFail)return show('danger','연결 지연','서버 응답을 기다리고 있다.');
    const room=WORLD.roomAt(reader.floor,reader.x,reader.z)?.id;
    const g=game.science,m=game.music;
    if(game.day===1 && room==='science' && !g.sealed && !g.watched && g.due && g.pursuing &&
       (clock>=g.due-4000 || g.strikeAt!=null && clock>=g.strikeAt-4000)){
      return show('danger','과학실',g.pursuing===seat?'모형이 내 쪽으로 온다.':'모형이 동료를 노린다.');
    }
    if(phase && phase!=='clear'){
      return show(phase,$('bellDetail').textContent,room==='corridor'+reader.floor?'발을 움직이지 마.':'복도로 나가지 마.');
    }
    const partner=Object.values(game.players).find(p=>p.id!==seat);
    if(partner?.trapped){
      const e=game.lockup,age=clock-(e?.knockAt??-Infinity);
      const knock=e?.id===partner.id && e.freedAt==null && !partner.away && age>=0 && age<1450;
      return show('danger','2-B 사물함',knock?'똑, 똑. 동료의 신호다.':'동료가 갇혀 있다.');
    }
    if(phase==='clear')return show(phase,'방송 종료','종이 멎었다.');
    if(game.day===2 && m.due && !m.sealed){
      const end=RULES.finalDeadline(m),inside=RULES.shadowInside(m);
      const call=m.progress===3?'인장 '+(m.imprints||0)+'/3':clock<m.hushUntil?'문고리 너머의 정적':
        m.guardBy?'문틈을 비추고 있다.':m.steadyBy?'추를 잡고 있다.':
        inside?'그림자가 문턱을 넘었다.':'그림자가 다가온다.';
      return show(inside || end-clock<=15000?'danger':'music','4회 종료까지 '+timeLeft(end,clock),call);
    }
    strip.hidden=true;
  }
  function bellHud(clock){
    const phase=RULES.bellPhase(game,clock),cue=$('bellCue');
    cue.hidden=!phase||own().trapped;
    if(cue.hidden){readingWarning(clock,phase);return;}
    cue.setAttribute('data-phase',phase);
    const warning=phase==='warning',clear=phase==='clear';
    const seconds=Math.ceil(((warning?game.bell.ringAt:game.bell.endAt)-clock)/1000);
    const hall=WORLD.roomAt(camera.floor,camera.x,camera.z)?.id==='corridor'+camera.floor;
    setText($('bellDetail'),clear?'방송 종료':warning?'하교 종까지 '+seconds+'초':'하교 종　'+seconds+'초');
    const trail=hall && RULES.dismissalTrail(game,camera.floor,clock);
    const marked=trail && trail.stoppedAt==null;
    let call='종이 멎을 때까지 복도로 나가지 마.';
    if(clear)call=marked && !game.mystery.roll.trace?'종이 멎었다. 마지막 발자국이 남았다.':'종이 멎었다. 이제 걸어도 돼.';
    else if(hall && warning)call='지금 멈춰. 발소리를 듣고 있어.';
    else if(marked && trail.count>4){
      const dx=trail.targetX-camera.x,dz=trail.targetZ-camera.z;
      const angle=Math.atan2(dx,dz)-camera.yaw;
      const where=Math.cos(angle)<-.72?'뒤쪽':Math.sin(angle)>.48?'왼쪽':Math.sin(angle)<-.48?'오른쪽':'눈앞';
      call='발은 그대로. '+where+' 바닥에 물소리가 난다.';
    }else if(hall)call='종이 멎을 때까지 움직이지 마.';
    setText($('bellCall'),call);
    readingWarning(clock,phase);
  }
  function lockerHint(clock){
    const e=game.lockup;
    if(!Number.isFinite(e?.firstKnockAt) || e.freedAt!=null)return '';
    const age=clock-e.firstKnockAt,driven=e.drivenAt!=null,roll=game.mystery.roll;
    if(age<300 || !game.players[e.id]?.trapped)return '';
    if(e.id!==seat){
      if(driven && clock-e.drivenAt<2250)return '형체가 물러난다. 가운데 철문을 열자.';
      if(!driven && age<5400 && WORLD.roomAt(camera.floor,camera.x,camera.z)?.id==='empty2')
        return '누가 철문 앞에 서 있다. 통풍구를 손전등으로 비춰 보자.';
      return '';
    }
    if(!game.practice && !roll.released){
      if(roll.vent && !camera.lamp)return camera.pitch<-.37?'빨간 동그라미가 수첩에 옮겨졌다.':'통풍구 아래 쪽지가 바뀌었다. 내려다보자.';
      if(!roll.vent && age<5400){
        if(!camera.lamp)return '철문 아래서 종이 긁는 소리가 난다.';
        return driven?'얼굴이 사라졌다. 손전등을 끄고 쪽지를 보자.':'「눈이 마주치면 손전등을 꺼.」';
      }
    }
    if(driven && clock-e.drivenAt<2000)return '바깥에서 비친 불빛에 얼굴이 물러났다.';
    return '';
  }
  function hud(force=false) {
    if(!game||!own()||departure||shroud)return;
    const t=performance.now();if(!force && t<hudAt)return;hudAt=t+140;
    setText($('chapter'),game.practice?'음악실 봉인 연습':game.day+'일차');
    setText($('motionLabel'),own().trapped?'시선':'이동');
    $('aim').hidden=own().trapped;
    $('use').classList.toggle('inLocker',own().trapped);
    if(game.book!==seat)lastPage='';
    $('bookBtn').classList.toggle('newPage',game.book===seat && lastPage!==RULES.notes(game,seat));
    const a=game.science.sealed,b=game.music.sealed;
    $('seal1').classList.toggle('on',a);$('seal2').classList.toggle('on',b);
    setText($('sealed'),'봉인 '+(+a + +b)+' / 2');setText($('objective'),RULES.objective(game,seat));
    const clock=session?game.tickAt:soloClock,m=game.music;
    bellHud(clock);castHud(clock);showCue('handCue','reader');
    if(game.day===2)passingHud(clock);
    $('musicCue').hidden=!m.due || m.sealed || game.phase!=='active';
    if (!$('musicCue').hidden) {
      const cue=clock<m.hushUntil?'문고리 너머의 정적':m.steadyBy?'메트로놈 고정':m.guardBy?'문틈 주시 중':'피아노 연주';
      setText($('musicCue'),m.progress===3?'봉인까지 남은 시간　'+timeLeft(RULES.finalDeadline(m)):
        cue+'　'+m.round+' / 4 · 이번 곡 '+timeLeft(m.due));
    }
    pianoStatus();
    const other=Object.entries(game.players).find(([key])=>key!==seat)?.[1];
    const knockAge=clock-(game.lockup?.knockAt??-Infinity);
    const helper=own().trapped && other && !other.trapped && other.floor===WORLD.lockup.floor &&
      Math.hypot(other.x-WORLD.lockup.x,other.z-WORLD.lockup.z)<2.2;
    const warning=lockerHint(clock);
    setText($('partner'),other&&peerAway?'동료 연결이 끊겼다. 괴담은 계속된다.':warning?warning:
      other?.fitting && !game.science.installed?(RULES.pinSupported(game,other.id)?
        '동료가 핀을 맞추고 있다. 불빛을 유지하자.':'동료가 핀을 맞추고 있다. 모형의 얼굴을 비추자.'):
      other?.trapped && knockAge>=0 && knockAge<1450?'똑, 똑. 2-B 분실물 사물함이 울린다.':
      helper?'철문 바로 앞에 동료가 있다.':'');
    updateAim(clock);
    setText($('lightBtn'),'손전등 '+(camera.lamp?'켬':'끔'));
  }
  // Reading the context is cheap. Keep the prompt on the same camera sample
  // as E instead of waiting for a whole HUD refresh after a fast turn.
  let aimChanged=true;
  function updateAim(clock){
    aimChanged=false;
    const ctx=RULES.context(game,seat,pose());
    const door=ctx?.target==='washKnock' && game.day===1 && game.mystery.knockBy===seat;
    const opening=ctx?.target==='heartCabinet' && MYSTERY.cabinetMoving(game,clock);
    $('use').classList.toggle('belowPrint',ctx?.target==='dutyPane'||ctx?.target==='chalkCode');
    $('use').hidden=!ctx?.label || game.phase!=='active'||opening||Boolean(door&&game.mystery.responseAt);
    if(ctx?.label)setText($('use').querySelector('span'),door?ctx.label+' · '+game.mystery.knocks+'번 울림':ctx.label);
    $('aim').classList.toggle('inReach',!$('use').hidden);
  }
  const roomLore={restroom:'서쪽 벽을 따라 세면대가 놓여 있다.',stairs1:'중간 계단참에서 돌아서면 2층으로 이어진다.',stairs2:'중간 계단참에서 돌아서면 1층으로 이어진다.',infirmary:'창가에 침대가 늘어서 있다.',broadcast:'숙직일지를 쓰던 방. 낡은 방송 마이크가 남아 있다.',entrance:'신발장과 벤치가 놓인 출입구.',class1a:'창가에 청소도구가 남아 있다.',class1b:'책걸상이 쓰러지고 종이가 흩어져 있다.',class1c:'칠판에 빗금이 끝없이 그어져 있다.',class2a:'교탁을 향해 줄 맞춘 책상들이 놓여 있다.',east1:'교사 동쪽 끝의 계단.',east2:'교사 동쪽 끝의 계단.',music:'문 너머로 피아노 연주가 들린다.',science:'표본장 너머에 준비실이 딸려 있다.',art:'창가에 이젤과 작업대가 남아 있다.',empty2:'창문이 판자로 막혀 있다.',corridor1:'남쪽 창으로 운동장이 보인다.',corridor2:'음악실에서 동쪽 계단까지 이어진다.'};
  function refreshPlanLatch(){
    const note=$('planLatch');
    if(!note || !game || game.practice)return;
    // Record only the party's own interactions, never an unseen solution.
    const known=game.eastOpen || !!game.eastLatch;
    note.hidden=!known;
    if(known)setText(note,game.eastOpen?'비상계단 · 사슬 풀림':'비상계단 · 사슬이 걸려 있다');
  }
  function sizePlan(){
    const scroll=dlg.querySelector('.mapScroll'),note=$('panNote');
    if(!scroll || !note)return;
    const wide=scroll.scrollWidth>scroll.clientWidth+1;
    note.hidden=!wide;
    scroll.tabIndex=wide?0:-1;
    if(wide){
      setText(note,matchMedia('(pointer:coarse)').matches?'좌우로 밀어 보기':'배치도를 선택하고 ← → 키로 이동');
      return scroll;
    }
  }
  function openMap(initial=true) {
    const campaign=Boolean(game && !game.practice);
    const pan=!initial && campaign?dlg.querySelector('.mapScroll')?.scrollLeft:undefined;
    if(initial){
      readingPlace=panel==='journal'?{y:dlg.scrollTop,past:$('past').open,extra:$('extraCase').open,
        question:$('question').textContent,detail:$('thoughtDetail').textContent,notes:$('journalText').textContent,
        compare:$('comparison').open,pencil,book:game.book,day:game.day,
        glass:glassPage?{ms:glassPage.ms,open:glassPage.paper.open}:null,
        rubbing:{pair:$('rubSheet').pair,marks:$('rubSheet').marks}}:null;
      const loan=campaign && MYSTERY.loanSlip(game,seat);
      mapFloor=loan?.mine?2:game?camera.floor:2;
      selectedRoom=game?WORLD.roomAt(camera.floor,camera.x,camera.z)?.id:'music';
    }
    const f=WORLD.floors[mapFloor],sx=18,p=6;
    const room=f.rooms.find(r=>r.id===selectedRoom)||f.rooms[0];
    const fixtures=campaign?[]:f.props.filter(o=>o.solid && o.w>=.7).map(o=>WORLD.propBounds(o,game?.washroom));
    const solids=fixtures.map(o=>'<rect x="'+((o.x-o.hw)*sx+p)+'" y="'+((o.z-o.hd)*sx+p)+'" width="'+o.hw*2*sx+'" height="'+o.hd*2*sx+'" fill="#98ae96" opacity=".16" stroke="#b2c6a7" stroke-width="1"/>').join('');
    const paths=WORLD.routes[mapFloor];
    const legs=!campaign&&routes?paths.map(path=>'<polyline points="'+path.map(([x,z])=>(x*sx+p)+','+(z*sx+p)).join(' ')+'" stroke="#a1c899" opacity=".8" stroke-dasharray="4 4" stroke-width="1.5" fill="none"/>').join(''):'';
    const stairPlans=WORLD.stairs.map(stair=>{
      const landing=stair.landing;
      const [first,second]=mapFloor===1?stair.flights:[stair.flights[1],stair.flights[0]];
      const startX=(first.x1+first.x2)/2,endX=(second.x1+second.x2)/2;
      const turnZ=(landing.z1+landing.z2)/2,endZ=second.z2-.18;
      let treads='';
      for(const flight of stair.flights){
        for(let step=0;step<=flight.steps;step++){
          const z=flight.z1+(flight.z2-flight.z1)*step/flight.steps;
          treads+='M'+flight.x1+' '+z+'H'+flight.x2;
        }
      }
      return '<g transform="translate('+p+' '+p+') scale('+sx+')" fill="none"><rect x="'+landing.x1+'" y="'+landing.z1+'" width="'+(landing.x2-landing.x1)+'" height="'+(landing.z2-landing.z1)+'" fill="#96aa97" fill-opacity=".15"/><path d="'+treads+'" stroke="#96aa97" opacity=".48" stroke-width=".05"/><path d="M'+startX+' '+endZ+'V'+turnZ+'H'+endX+'V'+endZ+'m-.26,-.46l.26,.46 .26,-.46" stroke="#c8d5aa" stroke-width=".10" stroke-linejoin="round"/></g>';
    }).join('');
    const rooms=f.rooms.map(r=>{
      const x=r.x1*sx+p,z=r.z1*sx+p,w=(r.x2-r.x1)*sx,h=(r.z2-r.z1)*sx;
      const fill=!campaign && r.id===room.id?'#485746':'#1d2b24';
      const text=r.name.replace('동쪽 비상계단','비상계단').replace('과학실 · 준비실','과학실');
      const labelY=/^(stairs|east)/.test(r.id)?z+h-7:z+h/2+4;
      const group=campaign?'<g>':'<g tabindex="0" role="button" aria-label="'+r.name+'" data-room="'+r.id+'" style="cursor:pointer">';
      const size=campaign?Math.min(16,(w-7)/text.length):11;
      return group+'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/><text x="'+(x+w/2)+'" y="'+labelY+'" text-anchor="middle" style="font-size:'+size+'px;paint-order:stroke;stroke:#243027;stroke-width:3px">'+text+'</text></g>';
    }).join('');
    const walls=f.walls.map(w=>'<line x1="'+(w.x1*sx+p)+'" y1="'+(w.z1*sx+p)+'" x2="'+(w.x2*sx+p)+'" y2="'+(w.z2*sx+p)+'" stroke="#aeb9a5" stroke-width="2.4"/>').join('');
    const soundSpot=WORLD.spots.piano;
    const rings=!campaign&&mapFloor===2&&showSounds&&(!game||!game.music.sealed)?[24,42].map(r=>'<circle cx="'+(soundSpot.targetX*sx+p)+'" cy="'+(soundSpot.targetZ*sx+p)+'" r="'+r+'" fill="none" stroke="#d09d86" opacity=".56" stroke-dasharray="3 4"/>').join(''):'';
    const pos=(point,color)=>'<circle cx="'+(point.x*sx+p)+'" cy="'+(point.z*sx+p)+'" r="4.5" fill="'+color+'" stroke="#111" stroke-width="1.5"/>';
    const dots=!campaign && game && camera.floor===mapFloor?pos(camera,'#e0eea4'):'';
    const tab=n=>'<button data-floor="'+n+'" aria-pressed="'+(n===mapFloor)+'" class="'+(mapFloor===n?'activeTab':'')+'">'+n+'층</button>';
    const depth=campaign?Math.max(...f.rooms.map(r=>r.z2)):WORLD.depth;
    const viewBox='0 0 '+(WORLD.width*sx+2*p)+' '+(depth*sx+2*p);
    const practice=!game&&room.id==='music'?'<button class="primary" data-do="musicPractice">음악실 봉인 연습</button>':'';
    const panes=f.windows.map(w=>'<line x1="'+((w.x-w.width/2)*sx+p)+'" x2="'+((w.x+w.width/2)*sx+p)+'" y1="'+(w.z*sx+p)+'" y2="'+(w.z*sx+p)+'" stroke="'+(w.kind==='yard'?'#81cdd7':'#71978f')+'" stroke-width="4"/>').join('');
    const previewTools=campaign?'':'<button data-do="rings" aria-pressed="'+showSounds+'">소리 반경 '+(showSounds?'켬':'끔')+'</button><button data-do="routes" aria-pressed="'+routes+'">동선 '+(routes?'켬':'끔')+'</button>';
    const controls='<div class="tabbar">'+tab(1)+tab(2)+previewTools+(campaign?'<span id="planLatch" hidden></span>':'')+'</div>';
    const scrollable=campaign?' tabindex="0" role="region" aria-label="층별 배치도, 좌우로 이동"':'';
    const drawing='<div class="mapScroll"'+scrollable+'><svg viewBox="'+viewBox+'" aria-label="'+mapFloor+'층 배치도">'+rooms+'<g pointer-events="none">'+solids+stairPlans+legs+rings+walls+panes+dots+'<g id="slipMarks"></g></g></svg></div>';
    if(campaign){
      modal('map','교사 배치도',controls+'<div class="maplayout floorPlan">'+drawing+'</div>'+
        '<p id="panNote" hidden>좌우로 밀어 보기</p>'+loanTray(),'mapDialog',fieldTab(false));
      const scroll=sizePlan();
      if(scroll)scroll.scrollLeft=pan??((camera.x*sx+p)/(WORLD.width*sx+2*p)*scroll.scrollWidth-scroll.clientWidth/2);
      refreshPlanLatch();refreshSlips();return;
    }
    let description=roomLore[room.id]||'중앙 복도로 이어지는 공간입니다.';
    if(game?.day===1 && (room.id==='music'||room.id==='corridor2'))description=room.id==='music'?'피아노 뚜껑 위에 먼지가 앉아 있다.':'복도 건너 과학실에서 플라스틱이 부딪히는 소리가 난다.';
    if(game?.day===2 && room.id==='science')description='어젯밤 덮은 흰 천 아래, 인체모형이 고요히 서 있다.';
    const inspector='<aside><small>선택한 공간</small><h3>'+room.name+'</h3><p>'+description+'</p>'+practice+'</aside>';
    const body=controls+'<div class="maplayout">'+drawing+inspector+'</div><p class="maplegend">'+(game?'연두색 점은 내 위치 · ':'')+'밝은 파란 선은 운동장 창문입니다.</p>';
    modal('map','교사 배치도',body,'mapDialog');
  }
  function lamp(){if(!game)return;camera.lamp=!camera.lamp;tone(camera.lamp?200:140,.025,.06);hud(true);}
  function newSolo(){
    replaceTarget=readSlot()?.raw;
    if(!replaceTarget){startSolo();return;}
    modal('newGame','새로 시작할까요?','<p>이 브라우저의 혼자 탐사 기록이 새 기록으로 바뀝니다.</p><div class="row"><button class="primary" data-do="close">취소</button><button data-do="replaceSolo">새로 시작</button></div>');
  }
  $('solo').onclick=newSolo;$('continueSolo').onclick=continueSolo;$('party').onclick=()=>party();$('previewMap').onclick=()=>openMap();
  $('mapBtn').onclick=()=>openMap();$('bookBtn').onclick=()=>journal();$('lightBtn').onclick=lamp;
  $('use').onclick=interact;$('pause').onclick=pause;
  $('handCue').onclick=passNote;
  showSound();
  $('audio').onclick=()=>{
    sound=!sound;saveSound();showSound();
    if(sound){wakeAudio();tone(330,.025,.11);}else silenceOutput();
  };
  $('quality').onclick=()=>{quality=quality==='normal'?'low':'normal';$('quality').textContent='화질 '+(quality==='normal'?'기본':'저사양');sceneSize();};
  dlg.addEventListener('submit',e=>{if(e.target.id==='joinForm'){e.preventDefault();enterRoom(true);}});
  dlg.addEventListener('click',e=>{
    if(shroud){showSecondDay();lockMouse();return;}
    const b=e.target.closest('button,[data-room]');if(!b)return;
    if(b.dataset.item){inspectItem(b.dataset.item);return;}
    if(b.dataset.clue){pickRecord(b.dataset.clue);return;}
    if(b.dataset.line!==undefined){flipLine(Number(b.dataset.line));return;}
    if(b.dataset.slip){chooseSlip(b.dataset.slip);return;}
    if(b.dataset.note){keyNote(b.dataset.note);return;}
    if(b.dataset.stamp!==undefined){pressStamp(+b.dataset.stamp);return;}
    if(b.dataset.tape){operateDeck(b.dataset.tape);return;}
    if(b.dataset.syllable!==undefined){typeName(+b.dataset.syllable);return;}
    if(b.dataset.floor){mapFloor=Number(b.dataset.floor);selectedRoom=WORLD.floors[mapFloor].rooms[0].id;openMap(false);return;}
    if(b.dataset.room){selectedRoom=b.dataset.room;openMap(false);return;}
    switch(b.dataset.do){
      case 'reconnect':resumeRoom();break;
      case 'fieldMap':openMap();break;
      case 'fieldNotes':journal();break;
      case 'compareCard':
        if(panel==='inspect' && inspected==='loanCard' && game.book===seat && game.day===1){
          journal();
          pickRecord('card');
          $('comparison').open=true;
          $('recordChoices').querySelector('[data-clue="card"]')?.focus();
        }
        break;
      case 'erasePair':pickRecord();break;
      case 'playGlass':flipGlassPage();break;
      case 'tiltClock':tiltClock();break;
      case 'cue':passNote();break;
      case 'skipDeparture':if(panel==='departure')showConclusion();break;
      case 'turnTag':turnTag();break;
      case 'pinLeft':rotatePin(-1);break;
      case 'pinRight':rotatePin(1);break;
      case 'lockPin':lockPin();break;
      case 'sweepGlass':sweepGlass();break;
      case 'flipHeart':
        if(study && inspected==='heart'){
          study.flip=!study.flip;study.tilt=study.flip?1.42:1.28;study.turn=0;heartText();
        }
        break;
      case 'rotatePaper':movePaper(0,true);break;
      case 'raisePaper':movePaper(-1);break;
      case 'lowerPaper':movePaper(1);break;
      case 'flipSeal':
        if(study && inspected==='sealPair' && !game.mystery.sealFit){
          study.flip=!study.flip;study.tilt=1.49;study.turn=0;sealText();
        }
        break;
      case 'turnLeft':turnItem(-.52,0);break;
      case 'turnRight':turnItem(.52,0);break;
      case 'focusHeel':
        if(study && inspected==='wetTrace'){
          study.zoom=!study.zoom;study.turn=0;study.tilt=study.zoom?1.49:1.39;traceText();
        }
        break;
      case 'checkSoles':
        if(study && inspected==='wetTrace' && game.book===seat && game.mystery.roll.shoes && MYSTERY.traceRecord(game)){
          showStudy(MYSTERY.shoeRecord(game));study.flip=true;study.tilt=1.38;study.turn=0;updateSoles();
        }
        break;
      case 'seeTrace':
        if(study && inspected==='rollShoes' && game.book===seat && MYSTERY.traceRecord(game))showStudy(MYSTERY.traceRecord(game));
        break;
      case 'flipShoe':
        if(study && inspected==='rollShoes'){
          study.flip=!study.flip;study.tilt=study.flip?1.28:.82;
          study.compare=0;updateSoles();
        }
        break;
      case 'traceCompare':
        if(study?.flip && inspected==='rollShoes' && game.mystery.roll.trace){
          study.compare=study.compare===0?-1:study.compare<0?1:0;
          updateSoles();
        }
        break;
      case 'flipKey':moveKey(true);break;
      case 'focusKey':moveKey(false);break;
      case 'resetItem':
        if(study?.scraps)break;
        if(study){resetStudy();if(inspected==='rollShoes')updateSoles();if(inspected==='heart')heartText();if(inspected==='sealPair')sealText();}
        if(study && inspected==='stallKey')keyText();
        if(study && inspected==='wetTrace')traceText();
        break;
      case 'close':closePanel();break;case 'home':home();break;case 'create':enterRoom(false);break;case 'solo':newSolo();break;
      case 'openNotes':
        journal();
        if((inspected.startsWith('roll')||inspected==='wetTrace')&&!$('extraCase').hidden){
          $('extraCase').open=true;$('extraCase').scrollIntoView({block:'nearest'});
        }
        break;
      case 'replaceSolo':
        if(readSlot()?.raw!==replaceTarget){
          home();toast('다른 탭에서 탐사 기록이 바뀌었습니다. 다시 확인하세요.');
        }else startSolo();
        break;
      case 'undoName':typeName(-1);break;
      case 'callName':callName();break;
      case 'musicPractice':startSolo(true);break;
      case 'copy':navigator.clipboard?.writeText(session.code).then(()=>toast('방 코드를 복사했습니다.')).catch(()=>toast('친구에게 화면의 방 코드를 알려주세요.'));break;
      case 'score':$('foundNotes').hidden=!$('foundNotes').hidden;pianoStatus();break;
      case 'reflect':
        showReflection($('question').hidden);
        // The sticky header can open the thought from the end of a long page.
        if(!$('question').hidden)dlg.scrollTop=0;
        break;
      case 'reflectMore':showReflection(!$('question').hidden,$('thoughtDetail').hidden);break;
      case 'give':command('give');break;
      case 'affix':openLid();break;
      case 'flipLid':fitLid(!instrument.camera.back);break;
      case 'rings':showSounds=!showSounds;openMap(false);break;
      case 'routes':routes=!routes;openMap(false);break;
    }
  });
  function look(dx,dy,scale){
    if(dx||dy)aimChanged=true;
    camera.yaw-=dx*scale;camera.pitch=Math.max(-1.25,Math.min(1.25,camera.pitch-dy*scale));
    if(own()?.trapped){
      camera.yaw=Math.max(-.78,Math.min(.78,camera.yaw));
      camera.pitch=Math.max(-1.1,Math.min(.59,camera.pitch));
    }
  }
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&isPlaying())look(e.movementX,e.movementY,.0023);});
  $('overlay').onpointerdown=e=>{
    if(wiping && !wiping.demo && !drag && e.target===$('overlay') && e.button===0){
      e.preventDefault();endStroke();drag={id:e.pointerId};touchGlass(e);return;
    }
    if(!study||panel!=='inspect'||drag||e.target!==$('overlay')||e.button!==0)return;
    if(study.scraps){e.preventDefault();grabPaper(e);return;}
    e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(inspected==='rollShoes' && study.flip && game.mystery.roll.trace)drag.sole=true;
  };
  canvas.onpointerdown=e=>{
    if(!isPlaying() || e.button!==0 || drag || document.pointerLockElement===canvas)return;
    wakeAudio();canvas.focus({preventScroll:true});
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(e.pointerType==='mouse')lockMouse();
  };
  // Drag events bubble to the window even after the pointer leaves the canvas.
  // A pointer lock supplies its own relative mouse events when granted.
  window.addEventListener('pointermove',e=>{
    if(padPointers.has(e.pointerId)){
      if(!e.buttons || !isPlaying()){releasePointer(e);return;}
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
      // Keep tracking a finger crossing the gaps. Leaving the pad stops
      // walking but the same finger can steer again without a fresh press.
      const next=hit?.dataset.key||'';
      if(next!==padPointers.get(e.pointerId)){
        padPointers.set(e.pointerId,next);
        paintPad();
      }
      return;
    }
    if(wiping && e.pointerId===drag?.id){
      if(e.buttons)touchGlass(e);else releasePointer(e);
      return;
    }
    if(study && panel==='inspect' && e.pointerId===drag?.id){
      if(!e.buttons){drag=null;return;}
      if(drag.paper){
        const delta=e.clientY-drag.y;
        if(Math.hypot(e.clientX-drag.x,delta)>=6)drag.moved=true;
        if(drag.moved)drag.offset=Math.max(-3,Math.min(3,study.scraps.dy+delta/drag.scale));
        return;
      }
      if(drag.sole){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
        drag.sole=false;
      }
      if(study.fitting){
        const steps=Math.trunc((e.clientX-drag.x)/36);
        drag.x+=steps*36;rotatePin(steps);return;
      }
      turnItem((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.008);
      drag.x=e.clientX;drag.y=e.clientY;return;
    }
    if(!isPlaying()||document.pointerLockElement===canvas||e.pointerId!==drag?.id)return;
    if(!e.buttons){drag=null;return;}
    look(e.clientX-drag.x,e.clientY-drag.y,.004);drag.x=e.clientX;drag.y=e.clientY;
  });
  function releasePointer(e){
    if(drag?.id===e.pointerId){
      if(drag.paper && study?.scraps && e.type==='pointerup'){
        const change=Math.round(drag.offset)-study.scraps.dy;
        const rotate=!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
        const held=paperPose();
        drag=null;movePaper(change,rotate,held);
      }
      if(drag?.sole && e.type==='pointerup' && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)tapSole(e.clientX,e.clientY);
      drag=null;endStroke();
    }
    if(padPointers.delete(e.pointerId))paintPad();
  }
  for(const eventName of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(eventName,releasePointer);
  document.addEventListener('pointerlockchange',()=>{drag=null;if(!document.pointerLockElement && isPlaying())pause();});
  const padKeys=document.querySelectorAll('[data-key]');
  function paintPad(){
    // Lifting the thumb ends the gesture. Missing a key only stops movement,
    // so the thumb can still slide back onto Sprint without a second tap.
    $('hud').classList.toggle('padHeld',padPointers.size>0 && !own()?.trapped);
    padKeys.forEach(b=>b.classList.toggle('pressed',held(b.dataset.key)));
  }
  function resetPad(){
    if(!padPointers.size)return;
    padPointers.clear();paintPad();
  }
  padKeys.forEach(b=>{
    b.onpointerdown=e=>{
      if(!isPlaying() || e.button!==0)return;
      e.preventDefault();
      // Window listeners still handle steering if capture is unavailable.
      try{b.setPointerCapture?.(e.pointerId);}catch{}
      padPointers.set(e.pointerId,b.dataset.key);paintPad();
    };
  });
  window.addEventListener('blur',()=>{keys.clear();resetPad();drag=null;if(game?.mode==='solo' && isPlaying())pause();});
  document.addEventListener('visibilitychange',()=>{
    if(glassPage)glassPage.last=null;
    lastTime=0;invalidateScene();
    if(departure)departure.last=null;
    if(shroud)shroud.last=null;
    if(document.hidden){
      keys.clear();resetPad();drag=null;silenceOutput();heardWash=false;
      if(game?.mode==='solo' && isPlaying())pause();
    }else enableOutput();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && e.repeat)return;
    if(shroud && e.key!=='Tab'){
      if(e.code==='Space'||e.code==='KeyE'||e.key==='Escape'){
        e.preventDefault();
        if(!e.repeat){showSecondDay();if(e.key!=='Escape')lockMouse();}
      }
      return;
    }
    if(departure && (panel==='departure'||e.repeat) && (e.code==='Space'||e.code==='KeyE'||e.key==='Escape')){
      e.preventDefault();
      if(!e.repeat)showConclusion();
      return;
    }
    if(panel && e.key==='Tab' && panel!=='home'){
      const items=[...dlg.querySelectorAll('button:not(:disabled),input,summary,[tabindex="0"]')].filter(el=>el.getClientRects().length);
      if(items.length && ((e.shiftKey&&[items[0],dlg].includes(document.activeElement))||(!e.shiftKey&&document.activeElement===items.at(-1)))){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}
      return;
    }
    if(e.key==='Escape'){if(!game&&panel==='home')return;e.preventDefault();if(panel)closePanel(false);else pause();return;}
    if(e.target.tagName==='INPUT' && !(e.target.id==='glassSeek' && ['KeyN','KeyM'].includes(e.code)))return;
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==='KeyQ' && !e.repeat){passNote();return;}
    if((e.key==='Enter'||e.key===' ') && e.target.dataset.room){e.preventDefault();selectedRoom=e.target.dataset.room;openMap(false);return;}
    if(panel==='sealing' && !e.repeat){
      if(e.code==='KeyN'){$('flipLid').click();return;}
      if(/^[1-3]$/.test(e.key)){pressStamp(Number(e.key)-1);return;}
    }
    if(panel==='piano' && /^[1-7]$/.test(e.key) && !e.repeat){keyNote(Object.keys(noteHz)[Number(e.key)-1]);return;}
    if(panel==='piano' && e.code==='KeyN' && !e.repeat && !$('fold').hidden){$('consult').click();return;}
    if(!game||game.phase!=='active')return;
    if(panel){
      if(calling && (/^(Digit|Numpad)[123]$/.test(e.code)||['Backspace','Enter','NumpadEnter'].includes(e.code))){
        // Let native activation work when a button has keyboard focus.
        if(e.code==='Enter' && e.target.tagName==='BUTTON' && e.target.matches?.(':focus-visible'))return;
        e.preventDefault();
        if(!e.repeat){
          if(e.code.endsWith('Enter'))callName();
          else typeName(e.code==='Backspace'?-1:Number(e.code.slice(-1))-1);
        }
        return;
      }
      if(mixer && /^(Digit|Numpad)[1-4]$/.test(e.code)){
        e.preventDefault();
        if(!e.repeat)flipLine(Number(e.code.slice(-1))-1);
        return;
      }
      if(study?.scraps && ['ArrowUp','ArrowDown','Space'].includes(e.code)){
        if(e.code==='Space' && e.target.tagName==='BUTTON' && e.target.matches?.(':focus-visible'))return;
        e.preventDefault();
        if(!e.repeat)movePaper(e.code==='ArrowUp'?-1:e.code==='ArrowDown'?1:0,e.code==='Space');
        return;
      }
      if(panel==='inspect' && study && inspected==='stallKey' && e.code==='Space'){
        if(e.target.tagName==='BUTTON' && e.target.matches?.(':focus-visible'))return;
        e.preventDefault();if(!e.repeat)moveKey(true);return;
      }
      if(tagStudy && e.code==='Space'){
        e.preventDefault();if(!e.repeat)turnTag();return;
      }
      if(deck && ['ArrowLeft','Space','ArrowRight'].includes(e.code)){
        e.preventDefault();
        if(!e.repeat)operateDeck(({ArrowLeft:'back',Space:'play',ArrowRight:'next'})[e.code]);
        return;
      }
      if(wiping && e.code==='KeyE'){e.preventDefault();if(!e.repeat)sweepGlass();return;}
      if(panel==='inspect' && study?.fitting && ['ArrowLeft','ArrowRight','KeyE'].includes(e.code)){
        e.preventDefault();
        if(!e.repeat){
          if(e.code==='KeyE')lockPin();else rotatePin(e.code==='ArrowLeft'?-1:1);
        }
        return;
      }
      if(panel==='inspect' && study && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();
        turnItem(e.code==='ArrowLeft'?-.13:e.code==='ArrowRight'?.13:0,
          e.code==='ArrowUp'?.075:e.code==='ArrowDown'?-.075:0);
        return;
      }
      if(!e.repeat && (panel==='journal'||(panel==='inspect' && inspected==='loanCard')) && e.code==='KeyM'){e.preventDefault();openMap();return;}
      if(!e.repeat && (panel==='inspect'||panel==='map') && e.code==='KeyN'){e.preventDefault();journal();}
      else if(!e.repeat && ((e.code==='KeyN'&&panel==='journal')||(e.code==='KeyM'&&panel==='map')||(e.code==='KeyE'&&panel==='inspect'))){e.preventDefault();closePanel();}
      return;
    }
    if(e.code==='Home'){e.preventDefault();camera.pitch=0;aimChanged=true;return;}
    if(['KeyW','KeyA','KeyS','KeyD','KeyI','KeyK','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();keys.add(e.code);return;}
    if(e.repeat)return;
    if(e.code==='KeyE')interact();if(e.code==='KeyF')lamp();if(e.code==='KeyM')openMap();if(e.code==='KeyN')journal();if(e.code==='KeyP')pause();
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  function held(code) {
    if(keys.has(code))return true;
    for(const padKey of padPointers.values())if(padKey===code)return true;
    return false;
  }
  function walk(dt,t) {
    if(!isPlaying())return;
    const vertical=Number(held('KeyK'))-Number(held('KeyI'));
    if(vertical)look(0,vertical,dt*1.24);
    if(own().trapped){
      look(Number(held('KeyD')||keys.has('ArrowRight'))-Number(held('KeyA')||keys.has('ArrowLeft')),
        Number(held('KeyS')||keys.has('ArrowDown'))-Number(held('KeyW')||keys.has('ArrowUp')),dt*1.5);
      return;
    }
    const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    if(turn)look(turn,0,dt*1.85);
    const running=held('Sprint');
    const f=Number(running||held('KeyW')||keys.has('ArrowUp'))-Number(held('KeyS')||keys.has('ArrowDown'));
    const side=Number(held('KeyD'))-Number(held('KeyA'));
    if(!f&&!side){camera.eyeHeight=1.59;return;}
    const speed=running||keys.has('ShiftLeft')||keys.has('ShiftRight')?4.3:2.75;
    const scale=dt*speed/Math.max(1,Math.hypot(f,side)),sy=Math.sin(camera.yaw),cy=Math.cos(camera.yaw);
    const next=WORLD.move(camera.floor,camera.x,camera.z,(sy*f-cy*side)*scale,(cy*f+sy*side)*scale,game.eastOpen,game.washroom,gameTime(t),game.science);
    if(Math.hypot(next.x-camera.x,next.z-camera.z)>.002){
      aimChanged=true;
      camera.eyeHeight=1.59+Math.sin(t*.011)*.025;
      if(t-lastFoot>Math.max(300,1320/speed)){lastFoot=t;tone(67,.04,.095,0,'triangle');}
    }
    Object.assign(camera,next);
  }
  // Isolated item previews have no world animation. Compare the sampled
  // pose, including the moving half of the paper, after advancing closeUp.
  function samePreview(next,previous){
    if(!previous)return false;
    for(const key in next){
      if(next[key]===previous[key])continue;
      if(key!=='sealFit' || !samePreview(next[key],previous[key]))return false;
    }
    return true;
  }
  let lastPreview=null;
  // A zero deadline forces the first frame after a view or surface change.
  function invalidateScene(){frameAt=0;lastPreview=null;}
  function sceneSize(){
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
    const scale=Math.min(devicePixelRatio||1,quality==='normal'?1.25:.75,(quality==='normal'?1450:820)/Math.max(w,h));
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));invalidateScene();
    if(panel==='piano')fitKeyboard();
    if(panel==='sealing')fitLid(instrument.camera.back);
    if(deck)fitTape();
    if(mixer)fitMixer();
    if(panel==='map' && game && !game.practice)sizePlan();
    if(calling){fitRoll();paintCall();}
  }
  let lastPeers={};
  function peers(dt){
    if(!game||!session||peerAway){lastPeers={};return [];}
    const arr=[];
    for(const [id,p] of Object.entries(game.players)){
      if(id===seat)continue;
      if(p.trapped || p.away){delete lastPeers[id];continue;}
      let v=lastPeers[id];
      if(!v||v.warp!==p.warp||v.floor!==p.floor || v.lamp!==p.lamp || v.fitting!==p.fitting)
        v=lastPeers[id]={...p};
      const k=1-Math.exp(-dt*13);
      v.x+=(p.x-v.x)*k;v.z+=(p.z-v.z)*k;
      v.yaw+=Math.atan2(Math.sin(p.yaw-v.yaw),Math.cos(p.yaw-v.yaw))*k;
      v.pitch+=(p.pitch-v.pitch)*k;
      arr.push(v);
    }return arr;
  }
  function drawFrame(t) {
    requestAnimationFrame(drawFrame);if(document.hidden){lastTime=t;return;}
    const elapsed=Math.max(0,t-(lastTime||t));lastTime=t;
    if(shroud){
      const before=shroud.elapsed;
      shroud.elapsed+=Math.max(0,t-(shroud.last??t));shroud.last=t;
      if(shroud.elapsed>=shroudDuration)showSecondDay();
      else if(before<1600 && shroud.elapsed>=1600)
        $('shroudCaption').textContent='천 끝에 피아노와 두 조각으로 찢긴 부적이 수놓여 있다.';
    }
    if(departure){
      if(panel==='end' && frameAt)return;
      if(panel==='departure'){
        departure.elapsed+=Math.max(0,t-(departure.last??t));departure.last=t;
        if(departure.elapsed>=departureDuration)showConclusion();
      }
    }
    // Keep the last composited scene behind stationary solo overlays.
    if(panel==='journal' && glassPage?.playing)advanceGlassPage(t);
    // Inspections can still rotate and animate while the solo clock is stopped.
    if(frameAt && !session && game?.mode==='solo' && (panel==='pause'||panel==='journal'||panel==='map'))return;
    // WORLD.move subdivides the path at 16 cm. Keep normal walking speed down
    // to 10 fps without letting a long stall skip an entire doorway.
    let dt=Math.min(.1,elapsed/1000);
    if(!session && game?.phase==='active' && panel!=='pause' && !readingSolo()){
      const finish=soloClock+elapsed;
      // Client movement is per-frame, but rules normally sample it every
      // 100 ms. Settle each side of the bell boundary on its own clock, so
      // the last stride of the warning cannot be charged to the ring.
      if(game.bell && isPlaying() && soloClock<game.bell.endAt){
        for(const edge of [game.bell.ringAt,game.bell.endAt]){
          if(soloClock>=edge || finish<edge)continue;
          const portion=dt*(edge-soloClock)/(finish-soloClock);
          soloClock=Math.max(soloClock,edge-1);
          walk(portion,t-(finish-edge));
          command('');
          soloClock=edge;dt-=portion;
        }
      }
      soloClock=finish;
    }
    walk(dt,t);
    advanceSweep(t);
    if(game && t>stepAt){stepAt=t+(game.phase==='waiting'?650:session?125:100);if(session && ['active','waiting'].includes(game.phase))sync();else if(!session && game.phase==='active'&&panel!=='pause'&&!readingSolo())command('');hud();}
    ambient(t);
    const handling=panel==='inspect' && (inspected==='rollBook'||study?.keyMotion||study?.printAt!=null||study?.sliding||drag?.paper);
    const frameRate=departure||shroud||wiping||instrument||deck||mixer||calling||handling?30:game&&!panel?(quality==='low'?30:60):(game?20:12);
    if(t+.5<frameAt)return;
    if(aimChanged && isPlaying())updateAim(gameTime(t));
    // Carry the fraction of a refresh forward on e.g. 75 and 144 Hz panels.
    // After a stall, start a new interval instead of submitting catch-up frames.
    const interval=1000/frameRate;
    if(!frameAt || t-frameAt>=interval)frameAt=t;
    frameAt+=interval;
    if(shroud){
      renderer.draw({...camera,shroudMs:shroud.elapsed},game,[],quality,gameTime(t));
      return;
    }
    if(departure){
      renderer.draw({...camera,departureMs:departure.elapsed},game,[],quality,gameTime(t));
      return;
    }
    if(!game){camera.yaw=WORLD.title.yaw+Math.sin(t*.00014)*.028;camera.pitch=WORLD.title.pitch+Math.sin(t*.0002)*.004;}
    if(mixer)mixer.view.paMixer.phase=Math.min(1,Math.max(0,(t-mixer.started)/380));
    const view=mixer?mixer.view:calling?calling.view:instrument?instrument.camera:wiping?glassCamera():panel==='inspect'?closeUp():own()?.trapped?lockupCamera():camera;
    if(view.study && !session && game?.mode==='solo'){
      const seal=game.music.sealCode;
      if(lastPreview && lastPreview.seal===seal && samePreview(view,lastPreview.view))return;
      lastPreview={view,seal};
    }else lastPreview=null;
    renderer.draw({...view,playerPose:reflectedPose(view)},game,
      instrument||wiping||calling||panel==='inspect'?[]:peers(1/frameRate),quality,game?gameTime(t):undefined);
  }
  function graphicError(message){$('hardError').hidden=false;$('hardError').textContent=message;$('solo').disabled=true;$('party').disabled=true;}
  async function resumeRoom(){
    if(game || reconnecting || pendingLookup || (panel!=='home' && panel!=='party'))return;
    const saved=savedRoom();
    if(!saved)return;
    reconnecting=saved;
    if(panel==='party')party();
    let result;
    try{
      result=await post('sync',{code:saved.code,token:saved.token});
      if(!result.state?.players?.[saved.seat])throw new Error('Missing room seat');
    }catch(e){
      if(reconnecting!==saved)return;
      reconnecting=null;
      const closed=closedRoom(e);
      if(closed)forgetRoom();
      const message=closed?'이전 방이 닫혔거나 참가 정보가 만료되었습니다.':
        panel==='party'?'서버에 연결하지 못했습니다. 잠시 후 다시 시도하세요.':
        '협동 방에 연결하지 못했습니다. 2인 협동에서 다시 연결할 수 있습니다.';
      if(panel==='party')party(message,!closed);else toast(message);
      return;
    }
    if(reconnecting!==saved)return;
    reconnecting=null;
    session={code:saved.code,token:saved.token};seq=result.lastSeq??Date.now()*10;
    seat=saved.seat;game=result.state;peerAway=Boolean(result.peerAway);copyPose(own());
    if(game.phase==='waiting')party();
    else if(game.phase==='active'){
      setPanel('');hud(true);toast(own().trapped?captureHint():'협동 방에 다시 연결했습니다.');
    }else ending();
  }
  window.addEventListener('resize',sceneSize);
  window.addEventListener('focus',invalidateScene);
  window.addEventListener('pageshow',invalidateScene);
  window.addEventListener('pagehide',flushSolo);
  window.addEventListener('storage',e=>{if(!game&&e.key===slot)showSlot();});
  showSlot();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();graphicError('3D 화면 연결이 끊어졌습니다. 브라우저를 새로 고쳐 다시 입장하세요.');});
  try{sceneSize();renderer=createSchoolRenderer(canvas);$('titleLoc').textContent='2층 · 거울 복도';requestAnimationFrame(drawFrame);resumeRoom();}
  catch(error){console.error(error);graphicError('3D 화면을 열 수 없습니다. Chrome 또는 Edge에서 그래픽 가속을 켜고 다시 열어주세요.');}
})();

;
globalThis.schoolGameLoaded=true;