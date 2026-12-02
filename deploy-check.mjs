import {stat,readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {assets,works} from './dist/works.js';
for(const src of Object.values(assets)){if(!(await stat('dist/'+src)).size)throw Error('Empty asset '+src);}
for(const work of works)for(const v of work.videos||[]){const path='dist/'+v.src;const s=await stat(path);if(!s.size||s.size>25*1024*1024)throw Error('Video size invalid '+path);const m=JSON.parse(execFileSync('D:/Agent/Trae CN/resources/app/bin/ffprobe.exe',['-v','error','-show_entries','format=duration:stream=codec_name','-of','json',path],{encoding:'utf8'}));if(!m.streams.some(s=>s.codec_name==='h264'))throw Error('Codec '+path);console.log(work.title,Math.round(s.size/1024/1024*10)/10+'MB',m.format.duration+'s');}
const main=await readFile('dist/main.js','utf8');if(!main.includes("from './editorial.js'"))throw Error('Wrong version');
console.log('Asset and video checks passed.');
