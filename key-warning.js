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
