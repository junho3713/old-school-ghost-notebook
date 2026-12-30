const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
for(const day of [1,2])for(const tap of [1,2]){
  test('mirror above basin '+tap+' on night '+day,()=>{
    const s=R.create('solo',1000),p=s.players.p1,t=W.spots['tap:'+tap];
    s.day=day;s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
    if(day===2){s.science.sealed=true;s.music.pattern=['미','라','솔'];}
    const use=()=>R.step(s,'p1',null,'use',s.tickAt+500).notice;
    const target=()=>R.context(s,'p1').target;
    Object.assign(p,{x:t.x,z:t.z,yaw:-Math.PI/2,pitch:0});
    assert.notEqual(target(),'mirrorCode');
    p.pitch=-.62;
    assert.equal(target(),t.id);
    assert.match(use(),/거울/);
    p.pitch=.06;
    s.lights.restroom=true;
    assert.equal(target(),'mirrorCode');
    assert.match(use(),/전등|벽/);
    assert.equal(M.view(s,'p1').mystery.visibleMirror,'');
    s.lights.restroom=false;p.lamp=false;
    assert.equal(target(),'mirrorCode');
    assert.match(use(),/손전등/);
    assert.equal(s.mystery.mirrorNote,'');
    assert.equal(s.mystery.mirrorRead,false);
    p.lamp=true;p.yaw=Math.PI/2;
    assert.notEqual(target(),'mirrorCode');
    p.yaw=-Math.PI/2;
    assert.equal(target(),'mirrorCode');
    assert(M.mirrorVisible(s,p));
    if(day===1){
      assert.match(use(),/1-A/);
      assert.match(R.notes(s,'p1'),/03번 칸 · 문 아래/);
      s.mystery.deskRead=true;
      assert.match(R.notes(s,'p1'),/형광등이 깜빡/);
      assert.doesNotMatch(R.notes(s,'p1'),/세 번|두드리|두 번/);
    }else{
      assert.equal(R.context(s,p.id).kind,'wipe');
      assert.equal(M.view(s,p.id).mystery.visibleMirror,'');
      assert.ok(use(),'the first inspection should give a hint');
      for(const zone of [3,0,4,1,2]){
        const view=M.view(s,p.id);
        assert.equal(view.mystery.visibleMirror,'');
        assert.equal(view.mystery.mirrorNote,'');
        assert.match(R.scoreLine(view,p.id),/□$/);
        assert.equal(target(),'mirrorCode');
        R.step(s,p.id,null,'wipe:'+zone,s.tickAt+150);
      }
      assert.equal(s.mystery.mirrorNote,s.music.pattern[2]);
      assert.equal(M.view(s,p.id).mystery.visibleMirror,s.music.pattern[2]);
      assert.match(R.scoreLine(s,p.id),/솔$/);
      assert.match(R.notes(s,'p1'),/칠판/);
      assert.notEqual(R.context(s,p.id).kind,'wipe','recorded notes can be read again');
      use();assert.equal(s.mystery.mirrorNote,s.music.pattern[2]);
    }
    p.pitch=-.62;
    assert.equal(target(),t.id);
    use();p.pitch=.06;
    assert.notEqual(target(),'mirrorCode');
    assert(!M.mirrorVisible(s,p));
    assert(day===1?s.mystery.mirrorRead:s.mystery.mirrorNote);
  });
}
