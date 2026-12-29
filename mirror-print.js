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
