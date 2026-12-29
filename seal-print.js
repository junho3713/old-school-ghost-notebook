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
