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
