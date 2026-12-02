import {spawnSync,spawn} from 'node:child_process';
import {statSync} from 'node:fs';
import {resolve} from 'node:path';

process.stderr.write('Ready for credential JSON on stdin (input is hidden).\n');
const input=await new Promise(resolveInput=>{let text='';const tty=process.stdin.isTTY;if(tty)process.stdin.setRawMode(true);process.stdin.setEncoding('utf8');const read=part=>{text+=part;if(/[\r\n]/.test(text)){process.stdin.removeListener('data',read);if(tty)process.stdin.setRawMode(false);process.stdin.pause();resolveInput(text.trim());}};process.stdin.on('data',read);process.stdin.resume();});
const credential=JSON.parse(input),baseEnv={...process.env,GIT_TERMINAL_PROMPT:'0',GIT_AUTHOR_NAME:'Sites',GIT_AUTHOR_EMAIL:'sites@users.noreply.openai.com',GIT_COMMITTER_NAME:'Sites',GIT_COMMITTER_EMAIL:'sites@users.noreply.openai.com'};
function git(args,env=baseEnv){const r=spawnSync('git',args,{encoding:'utf8',env,windowsHide:true,maxBuffer:8*1024*1024});if(r.status!==0)throw Error((r.stderr||'Git failed').split(credential.token).join('[redacted]'));return r.stdout.trim();}
const commits=git(['rev-list','--reverse','HEAD']).split('\n').filter(Boolean);
const env={...baseEnv,SITES_GIT_AUTHORIZATION:'Authorization: Bearer '+credential.token};for(const key of Object.keys(env))if(key.startsWith('GIT_TRACE')||key==='GIT_CURL_VERBOSE')delete env[key];
const auth=['-c','credential.helper=','-c','http.extraHeader=','-c','http.followRedirects=false',`--config-env=http.${credential.remote_url}.extraHeader=SITES_GIT_AUTHORIZATION`];
for(let i=0;i<commits.length;i++){await new Promise((ok,fail)=>{const child=spawn('git',[...auth,'push',credential.remote_url,commits[i]+':refs/heads/'+credential.branch],{env,windowsHide:true,stdio:['ignore','pipe','pipe']});let errors='';child.stderr.on('data',c=>errors+=c);child.on('close',code=>code===0?ok():fail(Error(errors.split(credential.token).join('[redacted]'))));child.on('error',fail);});console.log(`Uploaded asset batch ${i+1}/${commits.length}`);}
console.log('Split upload completed; final source tree is unchanged.');
