const assert=require('node:assert/strict');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const w=require('../world.js');
const rules=require('../rules.js');
const {route,face}=require('./verify-school-ritual.cjs');

const expected=['art','broadcast','class1a','class1b','class1c','class2a','empty2','entrance','infirmary','music','restroom','science'];
const allOff=s=>assert.deepEqual(s.lights,Object.fromEntries(expected.map(id=>[id,false])));
const aim=(s,where,target=where)=>{
  const p=s.players.p1;
  Object.assign(p,{floor:where.floor,x:where.x,z:where.z},face(where,target));
};
let time=Date.now();
const use=s=>rules.step(s,'p1',null,'use',++time);

function verifyRoomTargets(){
  const s=rules.create('solo',time);
  allOff(s);
  assert.deepEqual(Object.keys(w.lightSwitches).sort(),expected);
  for(const room of expected){
    const t=w.lightSwitches[room],plan=w.floors[t.floor];
    const plate=plan.props.find(q=>q.type==='lightSwitch' && q.room===room);
    const primary=plan.doors.find(d=>d.room===room && d.role!=='back');
    const stamp=expected.map(name=>s.lights[name]);
    assert.equal(t.room,room);
    assert(plan.lights.some(f=>f.room===room));
    assert.equal(plate.solid,false);
    assert(w.canStand(t.floor,t.x,t.z));
    assert(plate.w<.20 && primary.slide*(plate.x-primary.x)<-primary.width/2);
    assert(Math.sign(Math.cos(plate.yaw))===-primary.normalZ);
    assert(!plan.windows.some(win=>win.z===primary.z && Math.abs(plate.x-win.x)<(win.width+plate.w)/2));
    assert(route(w.spawn,t,false).length>0,room+' switch must be reachable');
    aim(s,t);
    assert.deepEqual(rules.context(s,'p1'),{target:t.id,kind:'use',label:t.name+' 조명 켜기'});
    const lamp=s.players.p1.lamp;
    assert.match(use(s).notice,/조명을 켰다/);
    assert.equal(s.lights[room],true);
    assert.match(rules.context(s,'p1').label,/조명 끄기/);
    assert.equal(lamp,s.players.p1.lamp);
    s.players.p1.yaw+=Math.PI;
    assert.notEqual(rules.context(s,'p1').target,t.id);use(s);
    assert.equal(s.lights[room],true);
    const hall={floor:t.floor,x:plate.x,z:primary.z+primary.normalZ*.56};
    assert(w.canStand(t.floor,hall.x,hall.z));
    aim(s,hall,t);
    assert.notEqual(rules.context(s,'p1').target,t.id,room+' cannot use through the wall');
    use(s);assert.equal(s.lights[room],true);
    const far={floor:t.floor,x:plate.x,z:plate.z-primary.normalZ*1.70};
    aim(s,far,t);assert.notEqual(rules.context(s,'p1').target,t.id);
    aim(s,t);assert.match(use(s).notice,/조명을 껐다/);
    assert.deepEqual(expected.map(name=>s.lights[name]),stamp);
    use(s);
  }
  // Isolate an obscured approach and exercise the normal furniture ray check.
  const t=w.lightSwitches.entrance,props=w.floors[t.floor].props;
  aim(s,t);
  props.push({type:'cabinet',solid:true,x:t.x,z:(t.z+t.targetZ)/2,hw:.18,hd:.10});
  try{
    assert.notEqual(rules.context(s,'p1').target,t.id);
    use(s);assert(s.lights.entrance);
  } finally {props.pop();}
  const practice=rules.createMusicPractice(time);
  allOff(practice);
  assert.equal(rules.context(practice,'p1').target,'musicDoor');
  const h=w.spots.musicDoor,opening=w.floors[2].doors.find(d=>d.room==='music'&&d.role==='front');
  const inside={floor:2,x:opening.x,z:opening.z-.55};
  aim(practice,inside,{targetX:h.insideX,targetZ:h.insideZ,targetY:h.targetY});
  assert.equal(rules.context(practice,'p1').target,'musicDoor');
  const m=w.spots.mannequin;
  s.items.heart=true;s.items.cloth=true;s.science.installed=true;s.science.stand=true;
  aim(s,m,{targetX:s.science.x,targetZ:s.science.z,targetY:1.25});
  assert.equal(rules.context(s,'p1').target,'mannequin');
  assert.equal(use(s).teleport,true);assert.equal(s.day,2);allOff(s);
  aim(s,w.lightSwitches.music);use(s);assert(s.lights.music);
  s.phase='won';rules.step(s,'p1',null,'restart',++time);allOff(s);
  console.log('All twelve lights are mounted on their inside jamb, walkable, separately aimable, occluded and reset each night. The music latch retains priority.');
}

async function verifyTwoClients(){
  const child=spawn(process.execPath,[path.join(__dirname,'../server.cjs')],
    {env:{...process.env,PORT:'0',HOST:'127.0.0.1'},windowsHide:true});
  try {
    const [banner]=await once(child.stdout,'data');
    const port=String(banner).match(/localhost:(\d+)/)[1];
    const call=async (endpoint,body)=>{
      const r=await fetch('http://127.0.0.1:'+port+'/api/'+endpoint,{method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      assert.equal(r.status,200);return r.json();
    };
    const host=await call('create',{}),guest=await call('join',{code:host.code});
    const sync=async (who,body={})=>{
      const r=await call('sync',{code:host.code,token:who.token,...body});
      assert.equal(r.teleport,false);
      who.state=r.state;
      return r;
    };
    await sync(host);allOff(host.state);allOff(guest.state);
    const t=w.lightSwitches.entrance;
    const walk=async who=>{
      const start=who.state.players[who.id];
      for(const waypoint of route(start,t,false)){
        await new Promise(resolve=>setTimeout(resolve,65));
        await sync(who,{pose:{...waypoint,warp:start.warp}});
      }
      await sync(who,{pose:{...who.state.players[who.id],...face(t,t)}});
    };
    await Promise.all([walk(host),walk(guest)]);
    const one=await sync(host,{action:'use',seq:1});
    assert(one.state.lights.entrance && one.notice.endsWith('켰다.'));
    assert((await sync(guest)).state.lights.entrance);
    assert((await sync(host,{action:'use',seq:1})).state.lights.entrance,'retried switch packet');
    assert.match((await sync(guest,{action:'use',seq:1})).notice,/껐다/);
    allOff((await sync(host)).state);
    console.log('Two independent HTTP players see each other toggle the same light; retransmission preserves its state.');
  } finally {child.kill();}
}
verifyRoomTargets();
verifyTwoClients().catch(error=>{console.error(error);process.exitCode=1;});
