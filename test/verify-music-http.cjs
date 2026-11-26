const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {route,face}=require('./verify-school-ritual.cjs');
const w=require('../world.js'), path=require('node:path');
const pause=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
  const proc=spawn(process.execPath,[path.join(__dirname,'../server.cjs')],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},windowsHide:true});
  try{
    const [banner]=await once(proc.stdout,'data');
    const port=String(banner).match(/localhost:(\d+)/)[1];
    async function api(name,body){
      const res=await fetch('http://127.0.0.1:'+port+'/api/'+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      assert.equal(res.status,200);return res.json();
    }
    const host=await api('create',{}), guest=await api('join',{code:host.code});
    async function sync(who,pose=null,action='',teleport=false){
      const snap=await api('sync',{code:host.code,token:who.token,pose,action});
      assert.equal(snap.teleport,teleport,'unexpected server reconciliation for '+who.id+' '+action);who.state=snap.state;
      return snap;
    }
    async function walk(who,name){
      const p=who.state.players[who.id],target=w.spots[name];
      const ascending=p.floor===1 && target.floor===2;
      const stair=w.stairs.find(q=>q.id==='central');
      let acrossLanding=false,climb=false;
      for(const waypoint of route(p,target,false)){
        await pause(65);await sync(who,{...waypoint,yaw:target.yaw,warp:p.warp,lamp:true});
        if(!ascending)continue;
        const accepted=who.state.players[who.id];
        if(!acrossLanding && w.stairAt(accepted.x,accepted.z)===stair && accepted.z<stair.landing.z2){
          assert.equal(accepted.floor,1);
          const invalid=await api('sync',{code:host.code,token:who.token,pose:{...accepted,floor:2}});
          assert(invalid.teleport);assert.equal(invalid.state.players[who.id].floor,1);
          acrossLanding=true;
        }
        if(accepted.floor===2){
          assert(acrossLanding);climb=true;
        }
      }
      if(ascending)assert(acrossLanding && climb,'server must accept full switchback ascent');
      const item=name==='mannequin'?{...target,targetX:who.state.science.x,targetZ:who.state.science.z}:target;
      await sync(who,{...who.state.players[who.id],...face(who.state.players[who.id],item)});
    }
    await sync(host);
    await Promise.all([walk(host,'book'),walk(guest,'broadcastLog')]);await sync(host,null,'use');await sync(guest,null,'use');
    assert.equal(host.state.day,1);assert.equal(host.state.music.pattern.length,0);
    assert(guest.state.mystery.broadcastRead);
    await Promise.all([walk(host,'deskMemo'),walk(guest,guest.state.mystery.ragSpot)]);
    await sync(host,null,'use');await sync(guest,null,'use');assert(host.state.mystery.deskRead && guest.state.items.cloth);
    await walk(host,'washKnock');await sync(host,{...host.state.players.p1,lamp:false});
    for(let i=0;i<3;i++){
      if(i)await pause(520);
      await sync(host,null,'use');
    }
    assert.equal(host.state.mystery.knocks,3);await pause(2600);await sync(host);assert(host.state.mystery.keyRevealed);
    await walk(host,'stallKey');await sync(host,null,'use');assert(host.state.mystery.keyTaken);
    await Promise.all([walk(host,'heartCabinet'),walk(guest,'mannequin')]);await sync(host,null,'use');
    assert(host.state.mystery.cabinetOpen && !host.state.items.heart);
    await sync(host,null,'use');assert(host.state.items.heart);
    await walk(host,'mannequin');await sync(host,null,'use');
    assert(host.state.science.installed);
    const oldGuest=guest.state.players.p2;
    await sync(host,null,'use',true);await sync(guest,oldGuest,'use',true);
    assert.equal(host.state.day,2);assert.equal(guest.state.day,2);
    assert(w.roomAt(1,guest.state.players.p2.x,guest.state.players.p2.z).id==='entrance');
    assert.equal(host.state.music.startedAt,0);
    const reconnected=await api('sync',{code:host.code,token:guest.token});
    assert.equal(reconnected.state.players.p2.warp,oldGuest.warp+1);assert.equal(reconnected.state.day,2);
    assert.equal(host.state.music.pattern.length,0);
    await Promise.all([walk(host,'tap:1'),walk(guest,'chalkCode')]);await sync(host,null,'use');await sync(guest,null,'use');
    assert(host.state.washroom.taps[0]);assert.equal(guest.state.mystery.chalkNotes.length,2);
    await walk(host,'mirrorCode');await sync(host,null,'use');assert(host.state.mystery.mirrorNote);
    await Promise.all([walk(host,'musicDoor'),walk(guest,'metronome')]);
    await sync(host,null,'use');await sync(guest,null,'use');await walk(host,'piano');
    const secret=host.state.music.pattern;assert.equal(secret.length,3);
    assert.equal(guest.state.music.pattern.length,0);
    for(const n of secret)await sync(host,null,'note:'+n);
    await sync(host,null,'use');await sync(guest);
    assert(host.state.music.sealed&&guest.state.music.sealed&&host.state.science.sealed);
    await walk(host,'exit');await sync(host,null,'use');assert.equal(host.state.phase,'active');
    await walk(guest,'exit');await sync(host,null,'use');await sync(guest);assert.equal(guest.state.phase,'won');
    console.log('Two HTTP clients discovered the notes, solved the 03 knock, unlocked the heart, recovered randomized cloth and reunited at the entrance. They reconnected, read the lit chalk and dark wet mirror, sealed the piano and escaped. Private pages, wrong-floor shortcuts and stale day 1 actions passed.');
  }finally{proc.kill();}
})().catch(err=>{console.error(err);process.exitCode=1;});
