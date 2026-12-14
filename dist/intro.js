import {gravityScene} from './intro-gravity.js';
import {createUniverse} from './intro-universe.js';
import {thumbnails} from './works.js?v=images-20261214';
import {homeImageKeys} from './home-models.js?v=images-20261214';
import {preloadImage} from './loading-assets.js';
const root=document.documentElement,home=!location.hash||location.hash==='#/'||location.hash==='#';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let app;const boot=()=>app ||= import('./main.js?v=images-20261214');
if(!home){root.classList.remove('intro-pending');boot();}
else{
 const intro=document.createElement('section');intro.id='neuralIntro';intro.setAttribute('aria-label','白建峰的思维宇宙');
 intro.innerHTML=`<canvas class="nebula-canvas" aria-hidden="true"></canvas><div class="nebula-vignette" aria-hidden="true"></div><header class="nebula-header"><a class="nebula-name" href="#/" aria-label="白建峰作品集首页"><b>白建峰</b><span>BAI JIANFENG</span></a><span class="nebula-edition">数字媒体设计 / 2026</span></header><h1 class="sr-only">白建峰的个人作品集 · 思维宇宙</h1><div class="nebula-entry"><div class="nebula-load" role="progressbar" aria-label="作品资源准备进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="nebula-load-label">正在准备作品</span><span class="nebula-load-number" aria-hidden="true">0%</span><span class="nebula-load-track" aria-hidden="true"><i></i></span></div><button class="nebula-retry" hidden>重新加载</button></div><p class="nebula-error" role="status"></p>`;
 document.body.append(intro);const behind=[...document.body.children].filter(el=>el!==intro&&el.tagName!=='SCRIPT');behind.forEach(el=>el.inert=true);
 const stop=createUniverse(intro.querySelector('canvas')),stopGravity=gravityScene(intro,true);
 const meter=intro.querySelector('.nebula-load'),label=intro.querySelector('.nebula-load-label'),number=intro.querySelector('.nebula-load-number'),bar=intro.querySelector('.nebula-load-track i'),retry=intro.querySelector('.nebula-retry'),error=intro.querySelector('.nebula-error');
 let target=0,current=0,frame=0,last=0,disposed=false,exiting=false;
 function show(value){number.textContent=Math.floor(value)+'%';bar.style.transform='scaleX('+(value/100)+')';meter.setAttribute('aria-valuenow',String(Math.floor(value)));}
 function tick(now){if(disposed)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;current+=(target-current)*(1-Math.exp(-dt*6));if(target===100&&100-current<.1)current=100;show(current);frame=requestAnimationFrame(tick);}
 async function enter(){if(exiting)return;exiting=true;target=100;label.textContent='即将进入';if(reduced){current=100;show(100);}else{const end=performance.now()+1800;while(current<99.9&&performance.now()<end)await wait(30);current=100;show(100);await wait(180);}await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));root.classList.remove('intro-pending');behind.forEach(el=>el.inert=false);intro.classList.add('nebula-exit');intro.inert=true;document.querySelector('main')?.focus({preventScroll:true});await wait(reduced?20:1600);disposed=true;cancelAnimationFrame(frame);stop();stopGravity();intro.remove();}
 async function run(){const start=performance.now();retry.hidden=true;error.textContent='';target=current=0;show(0);label.textContent='正在准备作品';
 const covers=[...new Set(homeImageKeys.map(key=>thumbnails[key]))];let completed=0;const total=covers.length+2,complete=()=>{completed++;target=completed/total*100;if(reduced){current=target;show(current);}};
 try{await Promise.all([...covers.map(src=>preloadImage(src,4500).then(complete)),Promise.race([document.fonts?.ready||Promise.resolve(),wait(2000)]).then(complete)]);label.textContent='正在进入';await wait(Math.max(0,(reduced?0:2200)-(performance.now()-start)));await boot();complete();await enter();}
 catch(e){app=null;label.textContent='准备未完成';error.textContent='请重试，或刷新页面。';retry.hidden=false;}}
 retry.addEventListener('click',run);if(!reduced)frame=requestAnimationFrame(tick);run();
}



