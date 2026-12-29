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
  label('봉인 순서',168,55,38,red,197);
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
  label('뚜껑의 인장을 차례로 눌러라',168,401,22,ink,271,'Malgun Gothic, sans-serif');
  // Two uneven traces of the old tear, staying faint over the instruction.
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
  type('칠판 앞',214,29,19,87);
  type('책상',214,52,24,76);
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
