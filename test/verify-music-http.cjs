const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {route,face,sealActions}=require('./verify-school-ritual.cjs');
const rules=require('../rules.js');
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
    host.seq=0;guest.seq=0;
    async function sync(who,pose=null,action='',teleport=false){
      const snap=await api('sync',{code:host.code,token:who.token,pose,action,seq:++who.seq});
      assert.equal(snap.teleport,teleport,'unexpected server reconciliation for '+who.id+' '+action);who.state=snap.state;
      return snap;
    }
    async function walk(who,name){
      const p=who.state.players[who.id],target=w.spots[name];
      const ascending=p.floor===1 && target.floor===2;
      const stair=w.stairs.find(q=>q.id==='central');
      let acrossLanding=false,climb=false;
      for(const waypoint of route(p,target,false)){
        const bell=who.state.bell;
        if(bell && who.state.tickAt<bell.endAt){
          await pause(bell.endAt-who.state.tickAt+50);
          await sync(who);
        }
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
    await Promise.all([walk(host,'heartCabinet'),walk(guest,'stubDriver')]);await sync(host,null,'use');
    assert(host.state.mystery.cabinetOpen && !host.state.items.heart);
    const opened=host.state.mystery.cabinetAt;
    assert.equal(opened,host.state.tickAt);
    await sync(host,null,'use');assert(!host.state.items.heart);
    await sync(guest,null,'use');assert(guest.state.mystery.stubDriver);
    assert.equal(guest.state.mystery.cabinetAt,opened);
    await pause(1400);
    await sync(host,null,'use');assert(host.state.items.heart);
    assert(host.state.mystery.stubDriver);
    await Promise.all([walk(host,'chestPin'),walk(guest,'mannequin')]);
    await sync(host,null,'use');await sync(guest);
    assert(guest.state.mystery.chestPin && guest.state.mystery.stubDriver);
    await walk(host,'mannequin');await sync(host,null,'use');
    assert(!host.state.science.installed);
    assert.equal(rules.context(host.state,host.id).kind,'fitting');
    const mark=rules.pinMark(host.state);
    assert(Number.isInteger(mark) && mark>=1 && mark<=7);
    await sync(host,null,'fit:'+mark);
    assert(host.state.science.installed);
    const oldGuest=guest.state.players.p2;
    await sync(host,null,'use',true);await sync(guest,oldGuest,'use',true);
    assert.equal(host.state.day,2);assert.equal(guest.state.day,2);
    assert(w.roomAt(1,guest.state.players.p2.x,guest.state.players.p2.z).id==='entrance');
    assert.equal(host.state.music.startedAt,0);
    const reconnected=await api('sync',{code:host.code,token:guest.token});
    assert.equal(reconnected.state.players.p2.warp,oldGuest.warp+1);assert.equal(reconnected.state.day,2);
    assert.equal(host.state.music.pattern.length,0);
    await Promise.all([walk(host,'sealRight'),walk(guest,'sealLeft')]);
    assert.equal((await sync(host,null,'use')).examined,'sealRight');
    const pickup=await sync(guest,null,'use');await sync(host);
    assert.equal(pickup.examined,'sealPair');
    for(const player of [host,guest]){
      assert(player.state.mystery.sealRight && player.state.mystery.sealLeft);
      assert.deepEqual(player.state.mystery.sealFit,{dy:2,turned:true,revision:0});
      assert(!('sealCode' in player.state.music));
    }
    await sync(host,null,'align:0:2:0');
    const duplicate=await api('sync',{code:host.code,token:guest.token,seq:guest.seq,action:'use'});
    assert.equal(duplicate.examined,'sealPair');assert.equal(duplicate.notice,pickup.notice);
    assert(duplicate.state.mystery.sealLeft && duplicate.state.mystery.sealRight);
    assert.deepEqual(duplicate.state.mystery.sealFit,{dy:2,turned:false,revision:1});
    assert.equal((await sync(guest,null,'align:0:0:0')).notice,'');
    assert.deepEqual(guest.state.mystery.sealFit,duplicate.state.mystery.sealFit);
    assert(!('sealCode' in guest.state.music));
    assert.match((await sync(guest,null,'align:1:0:0')).notice,/맞물렸다/);
    await sync(host);
    assert(!host.state.mystery.sealFit && !guest.state.mystery.sealFit);
    assert(Number.isInteger(guest.state.music.sealCode));
    assert.equal(host.state.music.sealCode,guest.state.music.sealCode);
    await Promise.all([walk(host,'tap:1'),walk(guest,'chalkCode')]);await sync(host,null,'use');await sync(guest,null,'use');
    assert(host.state.washroom.taps[0]);assert.equal(guest.state.mystery.chalkNotes.length,2);
    await walk(host,'mirrorCode');
    assert.equal(rules.context(host.state,host.id).kind,'wipe');
    assert.equal(host.state.mystery.visibleMirror,'');
    await sync(host,null,'use');
    for(const zone of [1,0,3,2,4]){
      assert.equal(host.state.mystery.visibleMirror,'');
      assert.equal(host.state.mystery.mirrorNote,'');
      assert.deepEqual(host.state.music.pattern,[]);
      await sync(host,null,'wipe:'+zone);
    }
    const third=host.state.music.pattern[2];
    assert.ok(third);
    assert.equal(host.state.mystery.visibleMirror,third);
    assert.equal(host.state.mystery.mirrorNote,third);
    assert.ok(rules.scoreLine(host.state,host.id).endsWith(third));
    await sync(guest);
    assert.equal(guest.state.mystery.mirrorNote,third);
    assert.deepEqual(guest.state.music.pattern,[]);
    await Promise.all([walk(host,'musicDoor'),walk(guest,'metronome')]);
    await sync(host,null,'use');await sync(guest,null,'use');await walk(host,'piano');
    const secret=host.state.music.pattern;assert.equal(secret.length,3);
    assert.equal(guest.state.music.pattern.length,0);
    for(const n of secret){
      await sync(host,null,'note:'+n);
      const touch=host.state.music.lastKey;
      assert.equal(touch.index,rules.pitches.indexOf(n));
      assert.ok(Number.isFinite(touch.at)&&touch.at<=host.state.tickAt);
      await sync(guest);
      assert.deepEqual(guest.state.music.lastKey,touch);
      assert.deepEqual(guest.state.music.pattern,[]);
    }
    await sync(host,null,'use');await sync(guest);
    for(const player of [host,guest]){
      assert.equal(player.state.music.imprints,0);
      assert(!player.state.music.sealed);
    }
    for(const [i,action] of sealActions(host.state).entries()){
      await sync(host,null,action);await sync(guest);
      for(const player of [host,guest]){
        assert.equal(player.state.music.imprints,i+1);
        assert.equal(player.state.music.sealed,i===2);
      }
    }
    assert(host.state.music.sealed&&guest.state.music.sealed&&host.state.science.sealed);
    await walk(host,'exit');await sync(host,null,'use');assert.equal(host.state.phase,'active');
    await walk(guest,'exit');await sync(host,null,'use');await sync(guest);assert.equal(guest.state.phase,'won');
    console.log('Two HTTP clients solved the 03 knock, shared the pin and screwdriver, recovered the heart and cloth and reunited at the entrance. They reconnected, shared two talisman halves, read the chalk and mirror, sealed the piano and escaped. Private pages, wrong-floor shortcuts and stale day 1 actions passed.');
  }finally{proc.kill();}
})().catch(err=>{console.error(err);process.exitCode=1;});
