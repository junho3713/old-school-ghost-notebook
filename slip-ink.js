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
