'use strict';
// Build a local gh-pages commit without changing the working tree or pushing.
const {execFileSync}=require('node:child_process');
const {buildWeb}=require('./web-build.cjs');
function git(args,input){
  return execFileSync('git',args,{cwd:__dirname,encoding:'utf8',input,maxBuffer:32*1024*1024}).trim();
}
if(git(['branch','--show-current'])!=='main'||git(['status','--porcelain']))
  throw Error('Commit the tested changes on main first');
if(git(['worktree','list','--porcelain']).includes('branch refs/heads/gh-pages'))
  throw Error('The Pages branch is checked out in another working tree');
const branch='refs/heads/gh-pages',remote='refs/remotes/origin/gh-pages';
const previous=git(['rev-parse','--verify',remote]);
const local=git(['for-each-ref','--format=%(objectname)',branch]);
if(local && local!==previous)throw Error('Review unpushed or remote Pages changes first');
const head=git(['rev-parse','main']);
// A non-zero exit here stops publication when main has diverged.
git(['merge-base','--is-ancestor','origin/main',head]);
const known=/^(?:\.nojekyll|index\.html|assets\/(?:(?:pack|props)-\d+-[a-f0-9]{16}\.bin|school-[a-f0-9]{16}\.js|(?:theme|piano)-[a-f0-9]{16}\.mp3))$/;
for(const name of git(['ls-tree','-r','--name-only',previous]).split('\n')){
  if(!known.test(name))throw Error('Review unrelated Pages file before replacing it: '+name);
}
const out=buildWeb({solo:true});
if(!out.get('index.html').includes('data-solo')||!out.get('index.html').includes('launchSchool('))
  throw Error('Not the solo web build');
out.set('.nojekyll',Buffer.alloc(0));
function tree(rows){return git(['mktree'],rows.join('\n')+'\n')}
const root=[],assets=[];
for(const [name,bytes] of out){
  if(!known.test(name))throw Error('Unexpected generated file: '+name);
  const hash=git(['hash-object','-w','--stdin'],bytes);
  const row='100644 blob '+hash+'\t'+name.replace(/^assets\//,'');
  (name.startsWith('assets/')?assets:root).push(row);
}
root.push('040000 tree '+tree(assets)+'\tassets');
const next=tree(root);
if(next===git(['rev-parse',previous+'^{tree}']))throw Error('No new Pages content');
if(git(['rev-parse','HEAD'])!==head||git(['status','--porcelain']))
  throw Error('Working tree changed during build');
const rev=git(['commit-tree',next,'-p',previous,'-m','Publish solo game from '+head.slice(0,10)]);
git(['update-ref',branch,rev,local||'0'.repeat(previous.length)]);
console.log(rev);
