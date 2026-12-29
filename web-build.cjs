'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {parts,template}=require('./build.cjs');
const {gzipSync}=require('node:zlib');
const {schoolBlocks,reorderBlock}=require('./model-codec.js');
const read=name=>fs.readFileSync(path.join(__dirname,name));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16);

// Keep existing models in their own stable buckets when new finds are added.
// The game names, material indices and all Blender precision remain unchanged.
function packProps(text,asset,solo){
  const raw=text.match(/\bconst SCHOOL_PROPS\s*=\s*(\{[\s\S]*\});\s*$/);
  if(!raw)throw Error('Unexpected Blender export');
  const props=JSON.parse(raw[1]);
  const groups=Array.from({length:10},()=>({parts:[],size:0}));
  schoolBlocks(props,(data,stride,name)=>{
    const i=name===null?0:name==='pianist'?1:name==='mannequin'?2:3+parseInt(digest(name).slice(0,4),16)%7;
    const g=groups[i],b=reorderBlock(Buffer.from(data,'base64'),stride,false),offset=g.size;
    g.parts.push(b);g.size+=b.length;
    return [i,offset,b.length];
  });
  const files=groups.map(({size,parts},i)=>{
    const bytes=Buffer.concat(parts);
    const file={url:asset('props-'+i,'bin',bytes),size};
    // Pages cannot negotiate gzip for arbitrary binary data. Provide one
    // compressed variant there and fall back to plain data on older browsers.
    if(solo)file.packed=asset('pack-'+i,'bin',gzipSync(bytes,{level:9}));
    return file;
  });
  return {props,files};
}

function buildWeb({solo=false}={}){
  const out=new Map();
  const asset=(id,ext,bytes)=>{
    const url='assets/'+id+'-'+digest(bytes)+'.'+ext;
    out.set(url,bytes);return url;
  };
  const plan=packProps(read(parts.PROPS).toString('utf8'),asset,solo);
  let page=template(solo);
  const scripts=[];
  page=page.replace(/<script>\/\* INSERT_(\w+) \*\/<\/script>/g,(_,key)=>{
    if(!Object.hasOwn(parts,key))throw Error('Unknown script '+key);
    if(key!=='PROPS')scripts.push(read(parts[key]).toString('utf8'));
    return '';
  });
  scripts.push('globalThis.schoolGameLoaded=true;');
  plan.game=asset('school','js',Buffer.from(scripts.join('\n;\n')));
  const styles=require('./build.cjs').styles()+'\n'+read('launch.css');
  page=page.replace('/* INSERT_STYLE */',()=>styles)
    .replace('</head>','<link rel="preload" as="script" href="'+plan.game+'"></head>')
    .replace('<body>',()=>'<body>\n'+read('launch.html')+'\n<div id="schoolContent" style="display:contents" inert>')
    .replace('data:audio/mpeg;base64,@@ELISE_BASE64@@',asset('piano','mp3',read('elise.mp3')))
    .replace('data:audio/mpeg;base64,@@THEME_BASE64@@',asset('theme','mp3',read('game-theme.mp3')));
  const loader=read('model-codec.js')+'\n'+read('web-load.js');
  const data=JSON.stringify(plan).replace(/</g,'\\u003c');
  if(/<\/script\b/i.test(loader))throw Error('Unexpected loader end tag');
  page=page.replace('</body>',()=>'</div><script>\n'+loader+'\nlaunchSchool('+data+');\n</script></body>');
  if(page.includes('/* INSERT_')||page.includes('_BASE64@@')||scripts.length!==Object.keys(parts).length-1)
    throw Error('Incomplete game template');
  out.set('index.html',Buffer.from(page));return out;
}

function writePages(dir){
  const out=buildWeb({solo:true});
  fs.mkdirSync(path.join(dir,'assets'),{recursive:true});
  for(const [file,bytes] of out)fs.writeFileSync(path.join(dir,file),bytes);
  fs.writeFileSync(path.join(dir,'.nojekyll'),'');
  console.log('Built web-pages/index.html and '+(out.size-1)+' assets');
}
module.exports={buildWeb,writePages};
