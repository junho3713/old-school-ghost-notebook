'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {request}=require('node:http');
const {gunzipSync}=require('node:zlib');
let child,port,files;
before(async()=>{
  child=spawn(process.execPath,[require.resolve('../server.cjs')],{windowsHide:true,
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'}});
  const [line]=await once(child.stdout,'data');
  port=Number(String(line).match(/localhost:(\d+)/)[1]);
});
after(()=>child?.kill());
// Preserve raw request paths and compressed bytes, including malformed paths
// a browser would normalize before sending.
function call(path,headers={},method='GET',data){
  return new Promise((resolve,reject)=>{
    const req=request({host:'127.0.0.1',port,path,method,headers},res=>{
      const chunks=[];
      res.on('data',part=>chunks.push(part));
      res.on('error',reject);
      res.on('end',()=>resolve({status:res.statusCode,h:res.headers,body:Buffer.concat(chunks)}));
    });
    req.on('error',reject);req.end(data);
  });
}
function manifest(){
  return files??=require('../web-build.cjs').buildWeb({solo:false});
}
test('health checks and co-op rooms remain independent of static delivery',async()=>{
  const health=await call('/health');
  assert.equal(health.status,200);assert.deepEqual(JSON.parse(health.body),{ok:true});
  async function post(route,data){
    const res=await call('/api/'+route,{'Content-Type':'application/json'},'POST',JSON.stringify(data));
    assert.equal(res.status,200);assert.equal(res.h['cache-control'],'no-store');
    return JSON.parse(res.body);
  }
  const {code,token}=await post('create',{});
  const peer=await post('join',{code});assert.equal(peer.id,'p2');
  const joined=await post('sync',{code,token,seq:1});
  assert.equal(joined.state.phase,'active');assert.equal(joined.lastSeq,1);
  assert.deepEqual(await post('leave',{code,token}),{ok:true});
});
test('only exact web manifest names are public',async()=>{
  for(const path of ['/server.cjs','/page.html','/game-theme.mp3','/assets/../index.html','/assets/%2e%2e%2findex.html',
    '/assets//index.html','/assets/..\\index.html','/assets/missing-0123456789abcdef.bin','//index.html','/api/create']){
    const res=await call(path);
    assert.equal(res.status,404,path);assert.equal(res.h['cache-control'],'no-store');
  }
});
test('the game page revalidates and compressed HTML, JS and mesh files keep distinct strong tags',async()=>{
  const page=await call('/?muted=1');
  assert.equal(page.status,200);assert.equal(page.h['cache-control'],'no-cache');
  assert.equal(page.h.etag,(await call('/index.html',{},'HEAD')).h.etag);
  const types={html:'text/html',js:'text/javascript',bin:'application/octet-stream'};
  const seen=new Set();
  for(const [name,expected] of manifest()){
    const ext=name.split('.').pop();
    if(ext==='mp3')continue;
    seen.add(ext);
    const path='/'+name,plain=await call(path,{'Accept-Encoding':'*;q=1, gzip;q=0'});
    assert.equal(plain.status,200,name);assert(plain.body.equals(expected),name);
    assert.equal(plain.h['content-type'].split(';')[0],types[ext]);assert.equal(plain.h['content-encoding'],undefined);
    assert.equal(plain.h['x-content-type-options'],'nosniff');
    assert.match(plain.h.etag,/^"[^"]+"$/);assert.equal(plain.h.vary,'Accept-Encoding');
    if(ext!=='html')assert.match(plain.h['cache-control'],/max-age=31536000, immutable/);
    const gzip={'Accept-Encoding':'br, gzip;q=0.8','If-None-Match':plain.h.etag};
    const [z,head]=await Promise.all([call(path,gzip),call(path+'?muted=1',gzip,'HEAD')]);
    assert.equal(z.status,200);assert.equal(z.h['content-encoding'],'gzip');assert.equal(z.h.vary,'Accept-Encoding');
    assert.notEqual(z.h.etag,plain.h.etag);assert(gunzipSync(z.body).equals(expected),name);
    assert.equal(head.status,200);assert.equal(head.h.etag,z.h.etag);
    assert.equal(head.body.length,0);assert.equal(Number(head.h['content-length']),z.body.length);
    const cached=await call(path,{...gzip,'If-None-Match':'"old", W/'+z.h.etag});
    assert.equal(cached.status,304);assert.equal(cached.h.etag,z.h.etag);assert.equal(cached.body.length,0);
  }
  assert.deepEqual(seen,new Set(Object.keys(types)));
});
test('music byte ranges preserve exact bytes, validators and HEAD metadata',async()=>{
  const songs=[...manifest()].filter(([name])=>name.endsWith('.mp3'));
  assert(songs.length);
  for(const [name,bytes] of songs){
    const path='/'+name,n=bytes.length,head=await call(path+'?muted=1',{'Accept-Encoding':'gzip'},'HEAD');
    assert.equal(head.status,200);assert.equal(head.h['content-type'],'audio/mpeg');
    assert.equal(head.h['content-encoding'],undefined);assert.equal(head.h['accept-ranges'],'bytes');
    assert.equal(head.h['x-content-type-options'],'nosniff');assert.match(head.h['cache-control'],/immutable/);
    assert.equal(Number(head.h['content-length']),n);assert.equal(head.body.length,0);
    const etag=head.h.etag;
    for(const [range,a,b] of [['0-0',0,0],['43-101',43,101],['-73',n-73,n-1],
      [n-33+'-',n-33,n-1],[n-5+'-'+(n+300),n-5,n-1]]){
      const headers={Range:'bytes='+range,'If-Range':etag};
      for(const method of ['GET','HEAD']){
        const part=await call(path,headers,method);
        assert.equal(part.status,206);assert.equal(part.h.etag,etag);
        assert.equal(part.h['content-range'],'bytes '+a+'-'+b+'/'+n);
        assert.equal(Number(part.h['content-length']),b-a+1);
        assert(method==='HEAD'?part.body.length===0:part.body.equals(bytes.subarray(a,b+1)));
      }
    }
    for(const range of [n+'-','7-2','-0','0-1,4-5','-']){
      for(const method of ['GET','HEAD']){
        const bad=await call(path,{Range:'bytes='+range},method);
        assert.equal(bad.status,416);assert.equal(bad.h['content-range'],'bytes */'+n);
        assert.equal(bad.body.length,0);
      }
    }
    const cached=await call(path,{Range:'bytes=0-10','If-None-Match':etag});
    assert.equal(cached.status,304);assert.equal(cached.body.length,0);
    const stale=await call(path,{Range:'bytes=0-10','If-Range':'W/'+etag});
    assert.equal(stale.status,200);assert.equal(stale.h['content-range'],undefined);assert(stale.body.equals(bytes));
  }
});
