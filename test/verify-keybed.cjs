'use strict';
const assert=require('node:assert/strict');
const test=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const ELISE_SCORE=require('../score-timing.js');
const source=file=>fs.readFileSync(require.resolve('../'+file+'.js'),'utf8');

function inside({polygon},x,y){
  let hit=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [a,b]=polygon[i],[c,d]=polygon[j];
    if((b>y)!==(d>y) && x<a+(y-b)*(c-a)/(d-b))hit=!hit;
  }
  return hit;
}
test('projected labels and hit areas follow the instrument and avoid the raised black keys',()=>{
  const piano=WORLD.floors[2].props.find(p=>p.type==='piano');
  for(const [width,height] of [[320,700],[390,844],[844,390],[1080,650],[1024,1024],[2560,1080]]){
    const {camera:c,buttons}=WORLD.keyView(width,height);
    const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),sp=Math.sin(c.pitch),cp=Math.cos(c.pitch);
    // Project local Blender coordinates with the game's camera matrix.
    function project(key,y,z){
      const dx=piano.x+z-c.x,dz=piano.z-(key+23-25.5)*2.255/52-c.z,dy=y-c.eyeHeight;
      const ahead=dx*sy+dz*cy,scale=height*.74/(ahead*cp+dy*sp);
      return [width/2+(dz*sy-dx*cy)*scale,height/2-(dy*cp-ahead*sp)*scale];
    }
    assert.equal(buttons.length,7);
    for(const [i,b] of buttons.entries()){
      const [x,y]=project(i,.939,.988);
      assert.ok(Math.abs(x-b.cx)+Math.abs(y-b.cy)<1e-7);
      assert.ok(b.step>40&&x>0&&x<width&&y>0&&y<height);
      for(const offset of [-.37,0,.37])for(const depth of [.91,.988,1.04]){
        const hit=project(i+offset,.939,depth);
        assert.deepEqual(buttons.filter(key=>inside(key,...hit)),[b]);
      }
      if(i===2||i===6)continue;
      for(const delta of [-.2,0,.2])for(const depth of [.7,.8,.874]){
        const cap=project(i+.5+delta,.9815,depth);
        assert.ok(!buttons.some(key=>inside(key,...cap)),'ebony must not trigger a wrong note');
      }
    }
  }
});

test('one WebGL action moves a whole ivory key on both cameras without re-uploading the piano',()=>{
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
  const ivory=new Set(),ebony=new Set();
  let data,tris=0,uploads=0,control;
  const gl=new Proxy({
    ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'indices',getExtension:()=>null,
    createBuffer:()=>({}),getUniformLocation:(_,id)=>id,getShaderParameter:()=>true,getProgramParameter:()=>true,
    uniform4f(id,...values){if(id==='keyAction')control=values;},
    bufferData(kind,buffer){
      uploads++;
      if(kind==='array'){data=buffer;return;}
      for(let i=0;i<buffer.length;i+=3){
        const j=buffer[i]*13,tag=data[j+12];
        if(tag> -20)continue;
        assert.equal(data[buffer[i+1]*13+12],tag);
        assert.equal(data[buffer[i+2]*13+12],tag);
        const key=(3.54-data[j+2])/WORLD.keybed.step+25.5;
        if(tag===-90)ebony.add(Math.floor(key));
        else {assert.ok(Math.abs(key-(-20-tag))<.5);ivory.add(-20-tag);}
        tris++;
      }
    }
  },{get:(obj,k)=>k in obj?obj[k]:noop});
  const src=['school-props','chalk-paths','music-board','mystery-art','render'].map(source).join('\n');
  const renderer=vm.runInNewContext(src+'\ncreateSchoolRenderer({width:800,height:450,getContext:()=>gl})',
    {WORLD,ELISE_SCORE,gl,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  assert.equal(ivory.size,52);
  assert.equal(ebony.size,36);
  for(let i=0;i<52;i++){
    assert.ok(ivory.has(i));
    assert.equal(ebony.has(i),i<51 && ![1,4].includes(i%7));
  }
  assert.ok(tris>=5000&&tris<6000,'keybed geometry budget');
  const game=RULES.createMusicPractice(1000),camera=WORLD.keyView(800,450).camera;
  const frame=(time,camera)=>{
    control=null;
    renderer.draw(camera,game,[],'normal',time);
    assert.ok(control);
    return control;
  };
  camera.hover=6;
  const before=uploads;
  game.music.lastKey={index:3,at:1000};
  assert.equal(frame(999,camera)[1],0);
  const [key,angle,focus,hover]=frame(1100,camera);
  assert.equal(key,3);assert.equal(focus,1);assert.equal(hover,6);
  assert.ok(angle>.03&&angle<.032);
  assert.deepEqual(frame(1100,game.players.p1).slice(0,3),[3,angle,0]);
  assert.ok(frame(1290,camera)[1]<angle);
  assert.equal(frame(1480,camera)[1],0);
  game.music.lastKey.index=7;
  assert.equal(frame(1100,camera)[1],0);
  assert.equal(uploads,before);
});
