'use strict';
const http = require('node:http');
const {createHash,randomBytes,randomInt} = require('node:crypto');
const gzip = require('node:util').promisify(require('node:zlib').gzip);
const rules = require('./rules.js');

const rooms = new Map();
const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const lifetime = 30 * 60 * 1000;
const states = new Set(['won','lost']);
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mp3:'audio/mpeg',bin:'application/octet-stream'};
let web;
function representation(body) {
  return {body,etag:'"'+createHash('sha256').update(body).digest('base64url')+'"'};
}
function webFile(name) {
  // API-only rooms and health checks need neither the web bundle nor its media.
  if(!web){
    const files=require('./web-build.cjs').buildWeb({solo:false});
    web=new Map();
    for(const [key,body] of files)web.set(key,{raw:representation(body)});
  }
  return web.get(name);
}
function acceptsGzip(header='') {
  let wildcard=false;
  for(const token of header.split(',')){
    const coding=/^(gzip|\*)(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i.exec(token.trim());
    if(!coding)continue;
    const allowed=coding[2]===undefined || Number(coding[2])>0;
    if(coding[1]!=='*')return allowed;
    wildcard=allowed;
  }
  return wildcard;
}
function byteRange(header,size) {
  const match=/^bytes=(\d*)-(\d*)$/i.exec(header);
  if(!match || !size)return null;
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1] && match[2]?Math.min(size-1,Number(match[2])):size-1;
  return start<=end?{start,end}:null;
}
async function serveWeb(req,res,name) {
  const file=webFile(name);
  if(!file)return json(res,404,{error:'요청한 경로가 없습니다.'});
  const ext=name.slice(name.lastIndexOf('.')+1),audio=ext==='mp3';
  const headers={'Content-Type':mime[ext],'X-Content-Type-Options':'nosniff',
    'Cache-Control':ext==='html'?'no-cache':'public, max-age=31536000, immutable'};
  let variant=file.raw;
  if(audio)headers['Accept-Ranges']='bytes';
  else {
    headers.Vary='Accept-Encoding';
    if(acceptsGzip(req.headers['accept-encoding'])){
      // Concurrent requests share the same off-thread compression and strong tag.
      file.compressed??=gzip(file.raw.body).then(representation);
      variant=await file.compressed;
      headers['Content-Encoding']='gzip';
    }
  }
  headers.ETag=variant.etag;
  const tags=req.headers['if-none-match'];
  if(tags && tags.split(',').some(t=>t.trim()==='*'||t.trim().replace(/^W\//,'')===variant.etag)){
    res.writeHead(304,headers);return res.end();
  }
  const range=req.headers.range,ifRange=req.headers['if-range'];
  let body=variant.body,status=200;
  if(audio && /^bytes=/i.test(range) && (!ifRange || ifRange===variant.etag)){
    const span=byteRange(range,body.length);
    if(!span){
      res.writeHead(416,{...headers,'Content-Range':'bytes */'+body.length,'Content-Length':0});
      return res.end();
    }
    headers['Content-Range']='bytes '+span.start+'-'+span.end+'/'+body.length;
    body=body.subarray(span.start,span.end+1);status=206;
  }
  res.writeHead(status,{...headers,'Content-Length':body.length});
  res.end(req.method==='HEAD'?undefined:body);
}
function roomCode() {
  let code;
  do {
    code = Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('');
  } while(rooms.has(code));
  return code;
}
function json(res, status, value) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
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
  if(req.method==='GET'||req.method==='HEAD'){
    if(route==='/health')return json(res,200,{ok:true});
    if(route==='/' || route==='/index.html' || /^\/assets\/[\w-]+-[a-f0-9]{16}\.(?:bin|js|mp3)$/.test(route)){
      try {return await serveWeb(req,res,route==='/'?'index.html':route.slice(1));}
      catch(error){
        console.error('Web build failed:',error);
        return json(res,500,{error:'게임 파일을 준비할 수 없습니다.'});
      }
    }
  }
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
  if(away)room.state.music.cue=null;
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
  const result=rules.step(room.state,player.id,pose,action,now,body.target);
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
