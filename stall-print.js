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
