const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const WORLD=require('../world.js');
const rules=require('../rules.js');
const ELISE_SCORE=require('../score-timing.js');
const {face,finishSeal}=require('./verify-school-ritual.cjs');

function aim(s,target,id='p1'){
  const t=WORLD.spots[target];
  Object.assign(s.players[id],{x:t.x,z:t.z,floor:t.floor},face(t,t));
  const c=rules.context(s,id);
  assert.equal(c.target,target);
  return c.label;
}
const press=(s,id='p1')=>rules.step(s,id,null,'use',s.tickAt+50).notice;

test('solo inspection before the handle, after locking, and after the third note',()=>{
  const s=rules.createMusicPractice(1000);
  assert.match(aim(s,'metronome'),/멈춘/);
  assert.match(press(s),/문고리/);
  assert.equal(s.music.steadyBy,null);
  aim(s,'musicDoor');press(s);
  rules.tick(s,s.music.hushUntil+300);
  assert.match(aim(s,'metronome'),/고정하기/);
  assert.match(press(s),/고정했다/);
  assert.match(aim(s,'metronome'),/고정된 추/);
  assert.match(press(s),/고정돼 있다/);
  assert.equal(s.music.steadyBy,'stand');
  aim(s,'piano');
  for(const note of s.music.pattern)rules.step(s,'p1',null,'note:'+note,s.tickAt+100);
  assert.equal(s.music.progress,3);
  assert.match(aim(s,'metronome'),/멈춘/);
  assert.match(press(s),/뚜껑/);
  aim(s,'piano');press(s);
  finishSeal(s,action=>rules.step(s,'p1',null,action,s.tickAt+50));
  assert.ok(s.music.sealed);
});

test('co-op inspection cannot displace the partner holding the weight',()=>{
  const s=rules.create('coop',1000);
  rules.addPlayer(s,1000);
  s.day=2;s.science.sealed=true;s.book='p1';s.bookDrop=null;
  aim(s,'musicRearDoor');press(s);
  assert.match(aim(s,'metronome','p2'),/붙잡기/);press(s,'p2');
  assert.match(aim(s,'metronome'),/동료/);press(s);
  assert.equal(s.music.steadyBy,'p2');
  assert.ok(rules.supportsPianist(s.music,'p1'));
  assert.match(aim(s,'metronome','p2'),/놓기/);press(s,'p2');
  assert.equal(s.music.steadyBy,null);
  assert.match(aim(s,'metronome'),/붙잡기/);
});

test('WebGL carries a single rigid arm through hush, playback, hold and release',()=>{
  // Each WebGL 1 element upload addresses only the immediately preceding vertices.
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
  let turn,vertices,rod=0,slider=0,ribs=0;
  const gl=new Proxy({
    ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',getExtension:()=>null,
    createBuffer:()=>({}),getUniformLocation:(_,key)=>key,
    getShaderParameter:()=>true,getProgramParameter:()=>true,
    uniform2f(key,s,d){if(key==='pendulumTurn')turn=Math.atan2(s,1-d);},
    bufferData(kind,upload){
      if(kind==='array'){
        assert.equal(vertices,undefined);
        assert.equal(upload.constructor.name,'Float32Array');
        assert.equal(upload.length%13,0);
        vertices=upload;return;
      }
      assert.equal(kind,'elements');
      assert.equal(upload.constructor.name,'Uint16Array');
      assert.equal(upload.length%3,0);
      const data=vertices;vertices=undefined;
      assert.ok(data && upload.every(index=>index<data.length/13),'invalid local vertex index');
      for(let n=0;n<upload.length;n+=3){
        const i=upload[n]*13,j=upload[n+1]*13,k=upload[n+2]*13;
        if(data[i+12]!==-10 && data[j+12]!==-10 && data[k+12]!==-10)continue;
        assert.ok(data[i+12]===-10 && data[j+12]===-10 && data[k+12]===-10,'split triangle');
        const y=data[i+1]-.83;
        if(y<.1 || y>.35)rod++;
        else if(y>.23 && y<.244 && data[i]-WORLD.spots.metronome.targetX>.077)ribs++;
        else slider++;
      }
    }
  },{get:(obj,key)=>key in obj?obj[key]:noop});
  const source=['school-props.js','chalk-paths.js','music-board.js','mystery-art.js','render.js']
    .map(file=>fs.readFileSync(require.resolve('../'+file),'utf8')).join('\n');
  const renderer=vm.runInNewContext(source+'\ncreateSchoolRenderer({width:800,height:450,getContext:()=>gl})',
    {WORLD,ELISE_SCORE,gl,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  assert.equal(vertices,undefined,'missing final element buffer');
  assert.ok(rod>0 && ribs>0 && slider>0);
  assert.equal(rod+slider+ribs,252,'rod, bevelled slider and three ribs only');
  const s=rules.createMusicPractice(1000);
  press(s);aim(s,'metronome');
  const frame=time=>{
    turn=undefined;
    renderer.draw(s.players.p1,s,[],'normal',time);
    assert.ok(Number.isFinite(turn));
    return turn;
  };
  const beat=s.music.hushUntil,centre=frame(beat-1);
  assert.equal(frame(beat),centre);
  assert.ok(frame(beat+300)>centre+.45 && frame(beat+900)<centre-.45);
  press(s);
  assert.equal(frame(beat+300),centre);
  assert.equal(frame(beat+900),centre);
  s.music.steadyBy=null;
  assert.ok(frame(beat+300)>centre+.45);
  const end=s.music.due,last=frame(end-1);
  rules.tick(s,end);
  assert.ok(Math.abs(frame(end)-last)<.01,'no snap between performances');
  s.music.progress=3;
  assert.equal(frame(end+300),centre);
});
