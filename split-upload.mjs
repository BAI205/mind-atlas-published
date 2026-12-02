import {spawnSync,spawn} from 'node:child_process';
import {statSync} from 'node:fs';
import {resolve} from 'node:path';

process.stderr.write('Ready for credential JSON on stdin (input is hidden).\n');
const input=await new Promise(resolveInput=>{let text='';const tty=process.stdin.isTTY;if(tty)process.stdin.setRawMode(true);process.stdin.setEncoding('utf8');const read=part=>{text+=part;if(/[\r\n]/.test(text)){process.stdin.removeListener('data',read);if(tty)process.stdin.setRawMode(false);process.stdin.pause();resolveInput(text.trim());}};process.stdin.on('data',read);process.stdin.resume();});
const credential=JSON.parse(input),baseEnv={...process.env,GIT_TERMINAL_PROMPT:'0',GIT_AUTHOR_NAME:'Sites',GIT_AUTHOR_EMAIL:'sites@users.noreply.openai.com',GIT_COMMITTER_NAME:'Sites',GIT_COMMITTER_EMAIL:'sites@users.noreply.openai.com'};
function git(args,env=baseEnv){const r=spawnSync('git',args,{encoding:'utf8',env,windowsHide:true,maxBuffer:8*1024*1024});if(r.status!==0)throw Error((r.stderr||'Git failed').split(credential.token).join('[redacted]'));return r.stdout.trim();}
const oldHead=git(['rev-parse','HEAD']),finalTree=git(['rev-parse','HEAD^{tree}']);
const entries=git(['ls-files','-z']).split('\0').filter(Boolean),groups=[];let group=[],bytes=0;
for(const file of entries.sort((a,b)=>statSync(a).size-statSync(b).size)){const size=statSync(file).size;if(bytes+size>40*1024*1024&&group.length){groups.push(group);group=[];bytes=0;}group.push(file);bytes+=size;}if(group.length)groups.push(group);
const indexEnv={...baseEnv,GIT_INDEX_FILE:resolve('.git','split-upload-index')};git(['read-tree','--empty'],indexEnv);let parent=null;const commits=[];
for(let i=0;i<groups.length;i++){git(['add','--',...groups[i]],indexEnv);const tree=git(['write-tree'],indexEnv);parent=git(['commit-tree',tree,...(parent?['-p',parent]:[]),'-m',`Upload site assets ${i+1}/${groups.length}`]);commits.push(parent);}
if(git(['rev-parse',parent+'^{tree}'])!==finalTree)throw Error('Split source tree differs from verified source');
git(['update-ref','refs/heads/source-before-split',oldHead]);git(['update-ref','refs/heads/'+credential.branch,parent,oldHead]);
const env={...baseEnv,SITES_GIT_AUTHORIZATION:'Authorization: Bearer '+credential.token};for(const key of Object.keys(env))if(key.startsWith('GIT_TRACE')||key==='GIT_CURL_VERBOSE')delete env[key];
const auth=['-c','credential.helper=','-c','http.extraHeader=','-c','http.followRedirects=false',`--config-env=http.${credential.remote_url}.extraHeader=SITES_GIT_AUTHORIZATION`];
for(let i=0;i<commits.length;i++){await new Promise((ok,fail)=>{const child=spawn('git',[...auth,'push',credential.remote_url,commits[i]+':refs/heads/'+credential.branch],{env,windowsHide:true,stdio:['ignore','pipe','pipe']});let errors='';child.stderr.on('data',c=>errors+=c);child.on('close',code=>code===0?ok():fail(Error(errors.split(credential.token).join('[redacted]'))));child.on('error',fail);});console.log(`Uploaded asset batch ${i+1}/${commits.length}`);}
console.log('Split upload completed; final source tree is unchanged.');
