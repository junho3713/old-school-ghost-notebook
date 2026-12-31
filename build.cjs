'use strict';
const fs = require('node:fs');
const path = require('node:path');

const source = __dirname;
const parts = {
  STYLE: 'style.css',
  ENTRY: 'wash-entry.js',
  WORLD: 'world.js',
  SCORE_TIMING: 'score-timing.js',
  RULES: 'rules.js',
  PROPS: 'school-props.js',
  MYSTERY_ART: 'mystery-art.js',
  CHALK_PATHS: 'chalk-paths.js',
  MUSIC_BOARD: 'music-board.js',
  REGISTER_PRINT: 'register-print.js',
  KEY_WARNING: 'key-warning.js',
  TRACE_PRINT: 'trace-print.js',
  MIRROR_PRINT: 'mirror-print.js',
  SEAL_PRINT: 'seal-print.js',
  PANE_PRINT: 'pane-print.js',
  STALL_PRINT: 'stall-print.js',
  CABINET_CARD: 'cabinet-card.js',
  SLIP_INK: 'slip-ink.js',
  RUBBING: 'rubbing.js',
  RENDER: 'render.js',
  MUSIC: 'music.js',
  THEME: 'theme.js',
  MYSTERY: 'mystery.js',
  WASHROOM_AUDIO: 'washroom-audio.js',
  CLIENT: 'client.js'
};
function template(solo){
  const page=fs.readFileSync(path.join(source,'page.html'),'utf8');
  if(!solo)return page;
  return page.replace('<html lang="ko">','<html lang="ko" data-solo>')
    .replace('1인칭 협동 공포','1인칭 공포')
    .replace('id="party"', 'id="party" hidden style="display:none"');
}
const styles=()=>[parts.STYLE,'slip.css'].map(name=>fs.readFileSync(path.join(source,name),'utf8')).join('\n');
module.exports={parts,template,styles};
if(require.main!==module)return;
if(process.argv.includes('--pages')){
  require('./web-build.cjs').writePages(path.join(source,'web-pages'));
  return;
}
let page=template(false);
for (const [name, filename] of Object.entries(parts)) {
  const marker = '/* INSERT_' + name + ' */';
  if (page.split(marker).length !== 2) throw new Error('Expected one marker: ' + marker);
  const content = name==='STYLE'?styles():fs.readFileSync(path.join(source, filename), 'utf8');
  const endTag = name === 'STYLE' ? /<\/style\b/i : /<\/script\b/i;
  if (endTag.test(content)) throw new Error('Unexpected HTML end tag in ' + filename);
  page = page.replace(marker, () => content);
}
for (const [marker,filename] of [['@@ELISE_BASE64@@','elise.mp3'],['@@THEME_BASE64@@','game-theme.mp3']]) {
  if (page.split(marker).length !== 2) throw new Error('Expected one audio marker for '+filename);
  page = page.replace(marker,fs.readFileSync(path.join(source,filename)).toString('base64'));
}
fs.writeFileSync(path.join(source, 'index.html'), page, 'utf8');
const workspaceOutputs = path.resolve(source, '..', '..', 'outputs');
if (path.basename(path.dirname(source)) === 'work' && fs.existsSync(workspaceOutputs)) {
  fs.writeFileSync(path.join(workspaceOutputs, 'old-school-3d.html'), page, 'utf8');
}
console.log('Built index.html (' + Buffer.byteLength(page) + ' bytes)');
