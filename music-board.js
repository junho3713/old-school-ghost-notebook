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
