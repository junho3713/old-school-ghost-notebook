'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const WORLD=require('../world.js'),RULES=require('../rules.js'),MYSTERY=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
const client=fs.readFileSync(require.resolve('../client.js'),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));

// Hold each response until the player has looked at another part of the sink.
async function atSink(){
  const room=RULES.create('coop',1000),station=WORLD.spots['tap:1'];
  RULES.addPlayer(room,1000);
  Object.assign(room.players.p1,{x:station.x,z:station.z,floor:1},face(station,station));
  const nodes=new Map(),requests=[],noop=()=>{};
  function el(id){
    if(!nodes.has(id))nodes.set(id,{textContent:'',focus:noop,addEventListener:noop,
      querySelector:()=>el(id+'Child'),querySelectorAll:()=>[],classList:{toggle:noop},setAttribute:noop});
    return nodes.get(id);
  }
  const response=(result={})=>({ok:true,json:async()=>({...result,lastSeq:0,state:structuredClone(MYSTERY.view(room,'p1'))})});
  const env={WORLD,RULES,MYSTERY,window:{addEventListener:noop},
    document:{getElementById:el,addEventListener:noop,querySelectorAll:()=>[]},
    innerWidth:960,innerHeight:540,devicePixelRatio:1,performance,URLSearchParams,AbortSignal,
    location:{protocol:'https:',search:'?muted=1'},matchMedia:()=>({matches:false}),
    requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,createSchoolRenderer:()=>({}),
    localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>JSON.stringify({code:'room',token:'test',seat:'p1'})},
    async fetch(path,init){
      const packet=JSON.parse(init.body);
      if(!packet.seq)return response(); // reconnect
      return new Promise((resolve,reject)=>requests.push({packet,reject,
        finish:()=>resolve(response(RULES.step(room,'p1',packet.pose,packet.action,room.tickAt+140,packet.target)))}));
    }};
  const marker="  window.addEventListener('resize',sceneSize);";
  vm.runInNewContext(client.replace(marker,'globalThis.qa={sync,aim:q=>Object.assign(camera,q)};'+marker),env);
  await flush();
  return {room,requests,sync:env.qa.sync,press:()=>el('use').onclick(),
    look:key=>env.qa.aim(face(station,WORLD.spots[key])),move:pos=>env.qa.aim(pos)};
}

test('an E queued during a poll cannot switch from a faucet to its plug or follow a player out of reach',async()=>{
  for(const move of [b=>b.look('plug:1'),b=>b.move({x:3.4})]){
    const b=await atSink();
    const poll=b.sync();
    b.press();move(b);
    b.requests[0].finish();await poll;
    b.sync();
    const next=b.requests[1];
    assert.equal(next.packet.action,'');
    next.finish();await flush();
    assert.deepEqual(b.room.washroom.taps,[false,false]);
    assert.deepEqual(b.room.washroom.plugs,[false,false]);
  }
});

test('two distinct presses still reach the same faucet with slight aim drift',async()=>{
  const b=await atSink();
  b.press();b.press();
  assert.equal(b.requests.length,1);
  const first=b.requests[0];
  b.move({yaw:first.packet.pose.yaw+.02});
  first.finish();await flush();
  assert.deepEqual(b.room.washroom.taps,[true,false]);
  const second=b.requests[1];
  assert.equal(second.packet.seq,first.packet.seq+1);
  assert.equal(second.packet.target,'tap:1');
  assert.equal(second.packet.pose.yaw,first.packet.pose.yaw+.02);
  second.finish();await flush();
  assert.deepEqual(b.room.washroom.taps,[false,false]);
  assert.equal(b.requests.length,2);
});

test('the next valid E survives a stale one, and a failed send retries the exact original packet',async()=>{
  const b=await atSink();
  const poll=b.sync();
  b.press();b.look('plug:1');b.press();
  b.requests[0].finish();await poll;
  const action=b.requests[1];
  assert.equal(action.packet.target,'plug:1');
  assert.equal(action.packet.action,'use');
  action.reject(new Error('network'));await flush();
  b.look('tap:1');b.press();
  const retry=b.requests[2];
  assert.deepEqual(retry.packet,action.packet);
  retry.finish();await flush();
  const last=b.requests[3];
  assert.equal(last.packet.seq,retry.packet.seq+1);
  assert.equal(last.packet.target,'tap:1');
  last.finish();await flush();
  assert.deepEqual(b.room.washroom.plugs,[true,false]);
  assert.deepEqual(b.room.washroom.taps,[true,false]);
});

test('the server checks the current target after movement, accepts legacy clients and never replays an E',async t=>{
  const server=spawn(process.execPath,[require.resolve('../server.cjs')],{windowsHide:true,
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'}});
  t.after(()=>server.kill());
  const [line]=await once(server.stdout,'data');
  const url='http://127.0.0.1:'+String(line).match(/localhost:(\d+)/)[1]+'/api/';
  async function post(path,body){
    const result=await fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    assert.equal(result.status,200);return result.json();
  }
  const {code,token}=await post('create',{});
  const {state}=await post('join',{code});
  const send=options=>post('sync',{code,token,action:'use',...options});
  const p=state.players.p1;
  assert.equal(RULES.context(state,'p1').target,'book');
  assert.equal((await send({seq:1,target:'exit'})).state.book,null);
  assert.equal((await send({seq:2,target:'book'})).state.book,'p1');
  const pose={...p,yaw:Math.PI/2,pitch:-.5,lamp:false};
  const stale=await send({seq:3,target:'book',pose});
  assert.equal(stale.teleport,false);
  assert.equal(stale.state.players.p1.lamp,false);
  assert.equal(RULES.context(stale.state,'p1').target,'give');
  assert.equal(stale.state.book,'p1');
  assert.equal((await send({seq:3,target:'give'})).state.book,'p1');
  assert.equal((await send({seq:4})).state.book,'p2');
});
