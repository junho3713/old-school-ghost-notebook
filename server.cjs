'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {randomBytes, randomInt} = require('node:crypto');
const rules = require('./rules.js');

const rooms = new Map();
const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const lifetime = 30 * 60 * 1000;
const states = new Set(['won','lost']);
const entry = path.join(__dirname,'index.html');
function roomCode() {
  let code;
  do {
    code = Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('');
  } while(rooms.has(code));
  return code;
}
function json(res, status, value) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(value));
}
function view(s,id) {
  return globalThis.MYSTERY.view(s,id);
}
async function payload(req) {
  const chunks = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if(size>4096) throw new Error('too large');
    chunks.push(part);
  }
  const data=JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error('object required');
  return data;
}
function seat(room,id,res) {
  const token=randomBytes(18).toString('hex');
  room.seats.set(token,{id,seq:0,seen:room.seen});
  json(res,200,{code:room.code,id,token,state:view(room.state,id),peerAway:peerAway(room,id,room.seen)});
}
function peerAway(room,id,now) {
  for(const seat of room.seats.values()) {
    if(seat.id!==id) return now-seat.seen>=15000;
  }
  return false;
}
const server = http.createServer(async (req,res)=>{
  const route=(req.url || '/').split('?')[0];
  if((req.method==='GET'||req.method==='HEAD') && (route==='/'||route==='/index.html')) {
    try {
      const page=await fs.promises.readFile(entry);
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
      return res.end(req.method==='HEAD' ? undefined : page);
    } catch {return json(res,500,{error:'index.html 파일을 찾을 수 없습니다.'});}
  }
  if(req.method==='GET' && route==='/health') return json(res,200,{ok:true});
  if(req.method!=='POST' || !['/api/create','/api/join','/api/sync','/api/leave'].includes(route)) {
    return json(res,404,{error:'요청한 경로가 없습니다.'});
  }
  if(!String(req.headers['content-type']||'').startsWith('application/json')) {
    return json(res,415,{error:'JSON 형식이 필요합니다.'});
  }
  let body;
  try {body=await payload(req);} catch {return json(res,400,{error:'요청 내용을 읽을 수 없습니다.'});}
  const now=Date.now();
  if(route==='/api/create') {
    if(rooms.size>=256) return json(res,503,{error:'현재 방이 가득 찼습니다.'});
    const code=roomCode();
    const room={code,state:rules.create('coop',now),seats:new Map(),seen:now};
    rooms.set(code,room);return seat(room,'p1',res);
  }
  const room=rooms.get(String(body.code || '').trim().toUpperCase());
  if(!room) return json(res,404,{error:'방을 찾을 수 없습니다. 방 코드를 확인하세요.'});
  if(route==='/api/join') {
    if(!rules.addPlayer(room.state,now)) return json(res,409,{error:'이미 두 명이 참가한 방입니다.'});
    room.seen=now;return seat(room,'p2',res);
  }
  const player=room.seats.get(body.token);
  if(!player) return json(res,403,{error:'참가 정보가 만료되었습니다.'});
  if(route==='/api/leave') {
    // The other player may still be waiting for the final poll.
    room.seats.delete(body.token);
    if(!states.has(room.state.phase) || !room.seats.size)rooms.delete(room.code);
    return json(res,200,{ok:true});
  }
  room.seen=now;
  player.seen=now;
  const away=peerAway(room,player.id,now);
  // A stale pose must not hold the mannequin in place after a disconnect.
  for(const actor of Object.values(room.state.players))actor.away=actor.id!==player.id && away;
  const reply=result=>json(res,200,{state:view(room.state,player.id),...result,peerAway:away,lastSeq:player.seq});
  const sequenced=Number.isSafeInteger(body.seq);
  if(sequenced && body.seq<=player.seq) {
    // Replay only the input result, never the old view or the action. A warp,
    // phase change or newer command invalidates the old investigation dialog.
    const last=player.last;
    if(body.seq===player.seq && last && last.phase===room.state.phase &&
        last.warp===room.state.players[player.id].warp)return reply(last.result);
    return reply({notice:'',teleport:false});
  }
  const pose=body.pose && typeof body.pose==='object' ? body.pose : null;
  const action=typeof body.action==='string' && body.action.length<=32 && room.seats.size===2 ? body.action : '';
  const result=rules.step(room.state,player.id,pose,action,now);
  if(sequenced){
    player.seq=body.seq;
    // Recover the caption of a lost playback response without turning the
    // reel again. Like an examined letter it belongs only to this client.
    player.last={phase:room.state.phase,warp:room.state.players[player.id].warp,
      result:result.examined||action==='tape:play'?result:{notice:'',teleport:Boolean(result.teleport)}};
  }
  return reply(result);
});
const cleanup=setInterval(()=>{
  for(const [code,room] of rooms) {
    const timeout=states.has(room.state.phase)? 10*60*1000 : lifetime;
    if(Date.now()-room.seen>timeout) rooms.delete(code);
  }
},60000);
cleanup.unref();
const port=Number(process.env.PORT || 3000);
server.listen(port,process.env.HOST || '0.0.0.0',()=>{
  console.log('구교사 괴담 수첩 http://localhost:'+server.address().port);
});
