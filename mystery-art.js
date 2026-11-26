/* Portable meshes for the sheets players find, the medicine locker and its key. */
function makeInvestigationProps(world,meshBuilder,signTexture,mat){
  const {paper,metal,wood,paint,glass}=mat;
  function build(model){const m=meshBuilder();model(m);return m.finish();}
  function printOnPage(m,text,y,w,d){
    const [u,v,r,b]=signTexture(text,'fieldNote');
    m.face([[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,d/2],[-w/2,y,d/2]],
      [0,1,0],'#efe7cf',-1,.04,[[u,v],[r,v],[r,b],[u,b]]);
  }
  const memo=build(m=>{
    m.box(0,.004,0,.25,.008,.18,'#a79a7c',paper);
    printOnPage(m,'당번에게',.009,.246,.176);
    m.face([[-.124,.009,-.088],[-.061,.009,-.088],[-.122,.031,-.037]],[0,.92,.3],'#c9bca2',paper);
  });
  const log=build(m=>{
    m.box(0,.006,0,.32,.022,.24,'#4a5950',wood);
    m.box(0,.019,0,.30,.016,.224,'#c7bda4',paper);
    printOnPage(m,'숙직 일지',.028,.297,.22);
  });
  const key=build(m=>{
    const bronze='#9c8051';
    for(let i=0;i<10;i++){
      const t=i*Math.PI/5,n=(i+1)*Math.PI/5;
      m.beam([-.043+.032*Math.cos(t),.014,.035*Math.sin(t)],[-.043+.032*Math.cos(n),.014,.035*Math.sin(n)],.007,bronze,metal);
    }
    m.box(.051,.014,0,.135,.013,.014,bronze,metal);
    m.box(.11,.014,.015,.013,.014,.037,bronze,metal);
    m.box(.087,.014,.012,.012,.014,.026,bronze,metal);
    m.beam([-.07,.013,0],[-.096,.013,-.034],.004,'#797464',metal);
    m.box(-.111,.012,-.055,.077,.012,.045,'#985446',paint);
  });
  const cabinet=world.floors[1].props.find(p=>p.type==='cabinet'&&p.room==='infirmary');
  const cab=build(m=>{
    const B=m.box,w=cabinet.w,d=cabinet.d;
    B(0,.82,-d/2+.023,w,1.64,.046,'#53625c',metal);
    for(const x of [-w/2+.024,w/2-.024])B(x,.82,0,.048,1.64,d,'#75847a',metal);
    for(const y of [.075,.55,.984,1.62])B(0,y,0,w,.045,d,'#788278',metal);
    for(const s of [-1,1]){
      const x=s*.72;
      B(s*.365,.82,0,.032,1.63,d,'#788278',metal);
      B(x,.58,d/2,w*.325,1.10,.035,'#75847c',metal);
      B(x,1.34,d/2,w*.325,.43,.026,'#485c59',glass);
      for(const yy of [.63,1.07])B(x,yy,d/2+.025,.069,.13,.034,'#afafa1',metal);
    }
  });
  const lockerDoor=build(m=>{
    m.box(.348,.81,0,.69,1.56,.039,'#809085',metal);
    m.box(.348,1.32,.022,.53,.32,.01,'#495957',glass);
    m.label(.347,1.07,.027,.38,.096,'교구 보관','paper',.015);
    m.box(.605,.92,.04,.050,.15,.032,'#c0b69b',metal);
    m.box(.602,.82,.032,.027,.032,.014,'#433e36',metal);
  });
  const chalk={};
  for(const note of ['도','레','미','파','솔','라','시','…']){
    chalk[note]=build(m=>m.label(0,0,0,.30,.18,note,'chalkMark',.035));
  }
  const S=world.spots;
  function draw(camera,game,bind,now,heart,cloth){
    const floor=camera.floor;
    const mystery=game?.mystery,rise=(floor-1)*world.floorHeight;
    if(floor===1){
      bind(memo,S.deskMemo.targetX,.834,S.deskMemo.targetZ,-.17);
      bind(log,S.broadcastLog.targetX,.832,S.broadcastLog.targetZ,.19);
      bind(cab,cabinet.x,0,cabinet.z,cabinet.yaw);
      // Its hinge stays at the left edge of the centre compartment.
      bind(lockerDoor,cabinet.x-cabinet.d/2-.022,0,cabinet.z-.35,cabinet.yaw-(mystery?.cabinetOpen?1.62:0));
      if(mystery?.cabinetOpen&&!game.items.heart)bind(heart,cabinet.x-.12,1.007,cabinet.z);
      if(mystery?.keyRevealed&&!mystery.keyTaken){
        const spot=S.stallKey,progress=Math.max(0,Math.min(1,(now-(mystery.answerAt||0))/620));
        bind(key,spot.targetX,.008,spot.targetZ-.43*(1-progress),-.32);
      }
      if(mystery&&!game.items.cloth && game.day===1){
        const spot=S[mystery.ragSpot];
        if(spot)bind(cloth,spot.targetX,.010,spot.targetZ,-.24);
      }
    }else if(game?.day===2){
      const spot=S.chalkCode;
      let notes=mystery.chalkNotes;
      if(!notes.length && MYSTERY.chalkVisible(game,camera)){
        notes=mystery.visibleChalk ?? game.music.pattern.slice(0,2);
      }
      for(let i=0;i<2;i++)bind(chalk[notes[i]]||chalk['…'],spot.targetX+.014,rise+spot.targetY,spot.targetZ+.18-i*.32,Math.PI/2);
    }
  }
  return {draw};
}
