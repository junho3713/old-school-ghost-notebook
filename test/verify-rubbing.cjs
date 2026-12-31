'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const R=require('../rules.js'),M=require('../mystery.js');
const rub=vm.runInNewContext(fs.readFileSync(require.resolve('../rubbing.js'),'utf8')+'\nRUBBING');
function draw(pair,marks){
  const bands=Array.from({length:24},()=>({classList:new Set()})),prompt={},status={};
  const paper={classList:new Set(),querySelector:()=>prompt,querySelectorAll:()=>bands,
    setAttribute(key,val){this[key]=val;},getBoundingClientRect:()=>({left:20,width:120})};
  const host={querySelector:key=>key==='button'?paper:status};
  rub.sheet(pair,host,marks);
  return {host,paper,bands,status,prompt};
}
test('each impression requires two matching records already in this reader’s possession',()=>{
  const s=R.create('coop',500);R.addPlayer(s,500);s.book='p1';s.bookDrop=null;
  const c=s.mystery,r=c.roll;
  Object.assign(c,{bookFound:true,deskRead:true,mirrorRead:true,broadcastRead:true,threadRead:true,keyTaken:true});
  Object.assign(r,{seen:true,letters:['가','나','다']});s.items.cloth=true;
  function check(key){
    const pair=key.split('-'),source=JSON.stringify(s);
    for(const selected of [pair,pair.slice().reverse()]){
      assert(rub.has(key));
      const first=M.compareRecords(s,'p1',selected.slice(0,1));
      assert(first.pages.find(row=>row.key===selected[1])?.linked);
      assert.equal(first.thought,'');
      const {selected:both,thought}=M.compareRecords(s,'p1',selected);
      assert.equal(both.length,2);assert.doesNotMatch(thought,/겹치는 자국이 없다/);
      assert.deepEqual(M.compareRecords(s,'p2',selected).pages,[]);
      assert.equal(JSON.stringify(s),source);
      const {paper,status,host}=draw(key);
      assert.match(host.innerHTML,/<svg/);
      assert(!status.textContent);paper.onclick({detail:0});
      assert(status.textContent);assert.equal(paper['aria-label'],status.textContent);
    }
  }
  for(const key of ['desk-glass','key-log','register-tape','mirror-tag','linen-thread'])check(key);
  c.cabinetOpen=true;
  assert.equal(M.compareRecords(s,'p1',['card','log']).selected.length,1);
  s.items.heart=true;
  check('card-log');
  assert.match(draw('card-log').host.innerHTML,/지문 옆에 작은 지문/);
  s.day=2;c.pullRead=true;
  assert(!M.compareRecords(s,'p1',['handle']).pages.some(p=>p.key==='pa'));
  c.pa={mask:4};check('handle-pa');
  c.mirrorNote='시';
  assert.equal(M.compareRecords(s,'p1',['last','chalk']).selected.length,1);
  c.chalkNotes=['도','레'];check('chalk-last');
  assert.match(draw('chalk-last').host.innerHTML,/젖은 분필/);
  assert(!M.compareRecords(s,'p1').pages.some(p=>p.key==='linen'));
  assert.equal(draw('not-a-pair').host.innerHTML,undefined);
});
test('a cancelled stroke can be continued across the map with no stuck pointer or false reveal',()=>{
  const marks=new Set(),a=draw('desk-glass',marks),event=(x,id=3)=>({clientX:x,pointerId:id,button:0});
  a.paper.setPointerCapture=()=>{throw new Error('stale pointer');};
  a.paper.onpointerdown(event(25));assert.equal(marks.size,0);
  a.paper.setPointerCapture=()=>{};
  a.paper.onpointerdown(event(25));a.paper.onpointermove(event(140,7));
  a.paper.onpointercancel(event(25));a.paper.onpointermove(event(140));
  a.paper.onclick({detail:1});
  assert(marks.size>0 && marks.size<6);assert(!a.status.textContent);
  const b=draw('desk-glass',marks);
  assert.equal(b.bands.filter(i=>i.classList.has('lift')).length,marks.size);
  b.paper.onpointermove(event(135));assert(!b.status.textContent);
  b.paper.onpointerdown(event(50));b.paper.onpointermove(event(135));b.paper.onpointerup(event(135));
  assert.match(b.status.textContent,/청소 검사/);assert(b.prompt.hidden);
  assert.equal(draw('desk-glass',marks).status.textContent,b.status.textContent);
  const keys=new Set();draw('desk-glass',keys).paper.onclick({detail:0});
  assert.equal(draw('desk-glass',keys).status.textContent,b.status.textContent);
});
