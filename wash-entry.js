/* Both restroom entrance leaves run on the corridor side of the same track. */
function makeWashEntry(door) {
  const width=door.width*.52, left=door.x-door.width/2, duration=350, handleX=width/2-.044;
  const panels=[0,1].map(i=>({
    closedX:left+width/2+i*(door.width-width),
    openX:left-width/2+(i===0?.020:.105),
    z:door.z+.119+i*.066
  }));
  function openness(state,now){
    const open=state?.entryOpen!==false;
    if(!Number.isFinite(now)||!Number.isFinite(state?.entryChangedAt))return open?1:0;
    const t=Math.max(0,Math.min(1,(now-state.entryChangedAt)/duration));
    const ease=t*t*(3-2*t);
    return open?ease:1-ease;
  }
  const panelX=(i,opening)=>panels[i].closedX+(panels[i].openX-panels[i].closedX)*opening;
  const moving=(state,now)=>Number.isFinite(state?.entryChangedAt) && now<state.entryChangedAt+duration;
  function intersects(x,z,r,x1,z1,x2,z2){
    const dx=x-Math.max(x1,Math.min(x2,x)), dz=z-Math.max(z1,Math.min(z2,z));
    return dx*dx+dz*dz<=r*r;
  }
  function onTrack(x,z,r){
    return intersects(x,z,r,panels[0].openX-width/2,panels[0].z-.04,panels[1].closedX+width/2,panels[1].z+.04);
  }
  function blocksMove(floor,x,z,r,state,now){
    if(floor!==1 || Math.abs(z-door.z)>.24+r || x<left-width-r || x>left+door.width+r)return false;
    if(moving(state,now))return onTrack(x,z,r);
    const opening=state?.entryOpen===false?0:1;
    return panels.some((p,i)=>{
      const cx=panelX(i,opening);
      return intersects(x,z,r,cx-width/2,p.z-.03,cx+width/2,p.z+.03);
    });
  }
  function blocksSight(p,end,state,key,cutsSight,now){
    if(p.floor!==1 || key==='washEntry')return false;
    const opening=openness(state,now);
    return panels.some((panel,i)=>{
      const cx=panelX(i,opening);
      return cutsSight(p,end,cx-width/2,panel.z-.03,cx+width/2,panel.z+.03);
    });
  }
  function target(p,state){
    const panel=panels[1],x=panelX(1,state?.entryOpen===false?0:1)+handleX;
    return {floor:1,targetX:x,targetZ:panel.z+(p.z>panel.z?.065:-.065),targetY:1.04};
  }
  function toggle(state,players,now){
    if(moving(state,now))return '';
    if(Object.values(players).some(p=>p.floor===1 && onTrack(p.x,p.z,.24)))return '문이 지나갈 자리를 비워 주세요.';
    state.entryOpen=state.entryOpen===false;
    state.entryChangedAt=now;
    return '화장실 출입문을 '+(state.entryOpen?'열었다.':'닫았다.');
  }
  return {panels,width,handleX,openness,panelX,blocksMove,blocksSight,target,toggle};
}
if(typeof module!=='undefined'&&module.exports)module.exports=makeWashEntry;
