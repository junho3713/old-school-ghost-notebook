// Web-only startup. Offline builds keep their single-file entry point.
async function loadSchoolBlock(file,signal){
  const compressed=file.packed && typeof DecompressionStream==='function' && typeof Blob.prototype.stream==='function';
  const url=compressed?file.packed:file.url;
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error('Missing model '+url);
  let bytes=await response.arrayBuffer();
  if(compressed && bytes.byteLength!==file.size){
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    bytes=await new Response(stream).arrayBuffer();
  }
  if(bytes.byteLength!==file.size)throw Error('Truncated model '+url);
  return bytes;
}

async function launchSchool(plan){
  const get=id=>document.getElementById(id);
  const retry=get('launchRetry'),cover=get('schoolLaunch'),content=get('schoolContent');
  function progress(value,message){
    get('launchFill').style.width=value+'%';
    get('launchPercent').textContent=value+'%';
    if(message)get('launchStatus').textContent=message;
  }
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),90000);
  try{
    progress(2,'구교사를 불러오는 중');
    const total=plan.files.reduce((sum,f)=>sum+f.size,0);
    let done=0;
    const blocks=await Promise.all(plan.files.map(async file=>{
      const bytes=await loadSchoolBlock(file,controller.signal);
      done+=file.size;
      progress(2+Math.floor(80*done/total));
      return bytes;
    }));
    globalThis.SCHOOL_PROPS=restoreSchool(plan.props,blocks);
    progress(88,'교실과 복도를 준비하는 중');
    // Yield before scene construction. Background tabs can suspend animation frames.
    await new Promise(resolve=>setTimeout(resolve,20));
    if(controller.signal.aborted)throw Error('Loading timed out');
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.onload=()=>globalThis.schoolGameLoaded?resolve():reject(Error('Incomplete game'));
      script.onerror=()=>reject(Error('Missing game script'));
      controller.signal.addEventListener('abort',()=>reject(Error('Loading timed out')),{once:true});
      script.src=plan.game;document.head.appendChild(script);
    });
    clearTimeout(timeout);
    progress(100,'준비 완료');
    cover.remove();content.inert=false;content.removeAttribute('inert');
  }catch(error){
    clearTimeout(timeout);controller.abort();
    console.error(error);
    get('launchStatus').textContent='구교사를 불러오지 못했습니다. 연결을 확인해 주세요.';
    retry.hidden=false;retry.onclick=()=>location.reload();retry.focus();
  }
}
