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

  label('황동 핀 · 과학실',158,229,27,251);
  label('일자드라이버 · 미술실',441,229,26,258);
  note('해골 표본 옮긴 날',158,-.034);
  note('이젤 수리 · 청색 얼룩',441,.019);
  label('심장 뒷면에서 파란 선이 끊겨 있음.',300,313,23,521,blue,serif);
  label('모형 어깨에 흰 실밥 한 올.',300,348,25,513,ink,serif);
  for(let i=0;i<2600;i++){
    rect(rand()*600,rand()*390,.6+rand()*2,.45+rand(),i%3?'#56391919':'#fff7da45');
  }
  c.restore();
}
