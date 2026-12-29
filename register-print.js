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
