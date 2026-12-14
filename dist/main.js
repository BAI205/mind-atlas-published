import {exhibitionPage,mountExhibition,referenceWorkPage} from './editorial.js?v=images-20261214';
import {showcaseCover} from './home-models.js?v=images-20261214';
import {createMindCore} from './mind-core.js';
import {works,assets,thumbnails} from './works.js?v=images-20261214';
import {exploreOrbit} from './explore.js?v=images-20261214';
import {gravityScene} from './gravity.js';
import {createUniverse,enhanceOrbit} from './universe.js';
import { readRoute, rememberAbility } from './navigation.js';
import { enhanceUI, navigateEffect } from './motion.js';
const abilities=[
 {id:'think',n:'01',en:'THINK',name:'判断与策略',short:'定义问题，找到方向。',desc:'展示如何理解需求、判断优先级，并把一个模糊的问题转化为可以推进的方向。',steps:['识别问题与使用场景','比较路径与取舍依据','形成清晰的方案方向'],evidence:['需求梳理','方案比较','关键决策'],x:32,y:39},
 {id:'research',n:'02',en:'RESEARCH',name:'学习与研究',short:'从信息中发现联系。',desc:'展示如何收集资料、理解陌生领域，并把观察整理成有依据的洞察。',steps:['提出需要验证的问题','收集并交叉核对信息','归纳发现与后续机会'],evidence:['调研记录','信息归纳','研究结论'],x:43,y:61},
 {id:'organize',n:'03',en:'ORGANIZE',name:'组织与协作',short:'让想法成为可推进的系统。',desc:'展示如何组织信息、分配任务，以及如何在人与工具之间建立清楚的协作流程。',steps:['拆解任务与信息关系','协调角色与工作流程','根据反馈调整推进方式'],evidence:['流程梳理','协作记录','任务复盘'],x:52,y:27},
 {id:'express',n:'04',en:'EXPRESS',name:'表达与沟通',short:'让想法被准确感知。',desc:'展示如何运用视觉、语言和叙事，将复杂内容转化为容易理解的表达。',steps:['明确受众与沟通目的','建立视觉与叙事语言','验证信息是否被理解'],evidence:['视觉方案','叙事结构','表达迭代'],x:70,y:43},
 {id:'execute',n:'05',en:'EXECUTE',name:'原型与迭代',short:'让概念走向可验证的结果。',desc:'展示如何制作原型、发现问题，并根据测试反馈不断改进作品。',steps:['制作最小可验证原型','记录测试与问题','迭代并总结改进结果'],evidence:['原型演示','测试记录','迭代对比'],x:65,y:73}
];
const main=document.querySelector('main'),dialog=document.querySelector('dialog');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cleanup=()=>{};
const arrow='<span aria-hidden="true">↗</span>';
const footer=()=>`<footer class="footer"><a class="brand personal-brand" href="#/" aria-label="白建峰作品集首页"><b>白建峰</b><span>BAI JIANFENG</span></a><p>每一种能力，都由真实的过程与作品支撑。</p><a href="#/about">了解更多 ↗</a><div class="footer-line"><span>白建峰 · 个人作品集</span><span>DIGITAL MEDIA DESIGN / 2026</span><a href="#/">回到首页 ↑</a></div></footer>`;

const workFor=a=>works.find(w=>w.n===a.n);
const workMeta=w=>({...abilities.find(a=>a.id===w.ability),n:w.n});
function workImage(w,cls=''){return '<img class="'+cls+'" src="'+assets[w.cover]+'" alt="'+w.title+' · '+w.type+'" style="object-position:'+w.position+'" decoding="async">';}
function coverFor(a){const w=workFor(a);if(w.kind==='ui')return '<div class="orbit-cover real-cover ui-preview">'+['ui-harbor','ui-lighthouse','ui-garden'].map(key=>'<img src="'+assets[key]+'" alt="情绪 App 界面" decoding="async">').join('')+'</div>';return '<div class="orbit-cover real-cover '+w.kind+'-preview">'+workImage(w)+'</div>';}
function card(a,from='ability'){const w=workFor(a);return '<a class="project-card" href="#/project/'+w.n+'?from='+(from==='work'?'work':a.id)+'" aria-label="查看'+w.title+'"><div class="project-art real-art '+w.kind+'-art">'+(w.kind==='ui'?coverFor(a):workImage(w))+'</div><div class="card-meta"><div><span>'+w.type+'</span><h3>'+w.title+'</h3></div></div></a>';}
function home(){return `<section class="universe-home"><canvas class="universe-canvas" aria-hidden="true"></canvas><h1 class="sr-only">白建峰的作品集</h1><div class="orbit-stage"><div class="orbit-ring ring-one" aria-hidden="true"></div><div class="orbit-ring ring-two" aria-hidden="true"></div><div class="mind-core" aria-hidden="true"><span>✳</span></div><div class="orbit-motion-control"><button class="orbit-pause-toggle" data-orbit-pause aria-pressed="false" aria-label="暂停旋转" title="暂停旋转"><span class="motion-glyph" aria-hidden="true"></span></button><span class="motion-status" aria-hidden="true">暂停旋转</span></div><nav class="orbital-works" aria-label="按能力探索作品">${works.map((w,i)=>{const a=workMeta(w);return `<div class="orbit-position" style="--i:${i}"><a class="orbit-card cover-${a.id}" data-work="${w.n}" data-ability="${a.id}" href="#/project/${a.n}?from=${a.id}" style="--i:${i}"><span class="orbit-meta">${a.en}</span>${showcaseCover(a)}<strong>${workFor(a).title}</strong><span class="orbit-state">${a.name}</span></a></div>`;}).join('')}</nav></div><div class="universe-hint"><span>拖动卡片旋转 · 点击查看</span><a href="#/work">全部作品</a></div></section><footer class="home-footer"><span>白建峰 / BAI JIANFENG</span><a href="#/about">关于我</a><span>© 2026</span></footer>`;}

function abilityPage(a){const related=works.filter(w=>w.ability===a.id);return '<section class="section capability-intro"><nav class="breadcrumbs" aria-label="当前位置"><a href="#/">首页</a><span>/</span><span aria-current="page">'+a.name+'</span></nav><div class="capability-heading"><span class="eyebrow">'+a.en+'</span><h1>'+a.name+'</h1></div></section><section class="section capability-work"><div class="project-grid">'+related.map(w=>card(workMeta(w))).join('')+'</div></section>'+footer();}
function workPage(){return referenceWorkPage();}

function workVideos(w){if(!w.videos?.length)return '';return '<section class="section work-videos" aria-label="'+w.title+'的视频演示"><h2>视频演示</h2><div class="video-grid">'+w.videos.map(v=>'<figure class="video-item"><video controls playsinline muted preload="none" poster="'+thumbnails[v.poster]+'" aria-label="'+w.title+' · '+v.title+'"><source src="'+v.src+'" type="video/mp4">浏览器无法播放此视频。</video><figcaption>'+v.title+'</figcaption><p class="video-error" hidden>视频暂时无法播放。<a href="'+v.src+'" target="_blank" rel="noopener">单独打开视频</a></p></figure>').join('')+'</div></section>';}

function projectPage(a,from){const w=workFor(a),back=from==='work'?'#/work':'#/ability/'+w.ability;return exhibitionPage(w,back,workVideos(w));}
function aboutPage(){return `<section class="section about-page"><span class="eyebrow">ABOUT / 关于我</span><div class="section-heading"><h1>设计，连接<br><em>更多可能。</em></h1></div><div class="about-body"><div class="about-visual about-motion" role="img" aria-label="缓慢交织的银蓝光线与节点"><svg class="about-flow" viewBox="0 0 520 460" aria-hidden="true"><defs><linearGradient id="about-flow-silver" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7a9ad9" stop-opacity=".2"/><stop offset=".45" stop-color="#b0d8f3"/><stop offset="1" stop-color="#9291df" stop-opacity=".35"/></linearGradient><radialGradient id="about-flow-halo"><stop stop-color="#648cd1" stop-opacity=".12"/><stop offset="1" stop-color="#648cd1" stop-opacity="0"/></radialGradient></defs><ellipse cx="260" cy="230" rx="210" ry="190" fill="url(#about-flow-halo)"/><g class="about-flow-field"><g class="flow-orbit flow-orbit-one"><ellipse cx="260" cy="230" rx="175" ry="77"/><circle cx="435" cy="230" r="3"/></g><g class="flow-orbit flow-orbit-two"><ellipse cx="260" cy="230" rx="175" ry="77"/><circle cx="85" cy="230" r="2.5"/></g><g class="flow-orbit flow-orbit-three"><ellipse cx="260" cy="230" rx="175" ry="77"/><circle cx="260" cy="153" r="2.5"/></g><path class="flow-contour" d="M96 255C145 80 211 123 260 230S375 380 424 205M116 282C170 358 205 276 260 230S350 102 404 178"/><path class="flow-signal" d="M96 255C145 80 211 123 260 230S375 380 424 205"/><path class="flow-signal flow-signal-secondary" d="M116 282C170 358 205 276 260 230S350 102 404 178"/><circle class="flow-center" cx="260" cy="230" r="5"/><circle class="flow-center-ring" cx="260" cy="230" r="16"/></g></svg></div><div><h2>白建峰</h2><p class="personal-role">BAI JIANFENG / 数字媒体设计</p><p>这是一份以能力为线索组织的个人作品集。通过项目、过程与复盘，让不同方向的实践形成清晰的联系。</p><span class="eyebrow">目前关注的方向</span><div class="tags"><span>AI 测试与协作</span><span>平面与视觉设计</span><span>运营与项目协作</span></div><div class="contact-note" id="contact"><h3>保持联系</h3><p>联系信息待补充</p></div></div></div></section>${footer()}`;}
function particles(){
 const canvas=document.querySelector('#dust');if(!canvas||reduced)return ()=>{};
 const ctx=canvas.getContext('2d');let frame;const dots=Array.from({length:75},()=>({x:.3+Math.random()*.42,y:.23+Math.random()*.45,r:Math.random()*1.4+.4,t:Math.random()*6.28}));
 const resize=()=>{canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;};resize();addEventListener('resize',resize);
 const draw=t=>{ctx.clearRect(0,0,canvas.width,canvas.height);dots.forEach(p=>{ctx.fillStyle=`rgba(157,210,255,${.15+.22*(1+Math.sin(t*.001+p.t))/2})`;ctx.beginPath();ctx.arc((p.x+Math.sin(t*.00015+p.t)*.009)*canvas.width,(p.y+Math.cos(t*.00018+p.t)*.012)*canvas.height,p.r,0,7);ctx.fill();});frame=requestAnimationFrame(draw);};frame=requestAnimationFrame(draw);
 return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',resize);};
}
function render(){
 main.querySelectorAll('video').forEach(video=>{video.pause();video.querySelectorAll('source').forEach(source=>source.removeAttribute('src'));video.removeAttribute('src');video.load();});
 cleanup();dialog.close();document.body.classList.remove('menu-open');
 const {path:route,from}=readRoute(location.hash),parts=route.split('/');
 const a=abilities.find(a=>a.id===parts[2]);
 main.dataset.page=parts[1]||'home';
 main.dataset.ability=a?.id||(parts[1]==='project'?abilities.find(b=>b.n===parts[2])?.id:'')||'';
 if(parts[1]==='ability'&&a)rememberAbility(a.id);
 if(route==='/')main.innerHTML=home();
 else if(parts[1]==='ability'&&a)main.innerHTML=abilityPage(a);
 else if(parts[1]==='work')main.innerHTML=workPage();
 else if(parts[1]==='project'&&works.some(w=>w.n===parts[2]))main.innerHTML=projectPage(workMeta(works.find(w=>w.n===parts[2])),from);
 else if(parts[1]==='about')main.innerHTML=aboutPage();
 else main.innerHTML=`<section class="section not-found"><h1>这里还没有内容。</h1><a href="#/">返回首页 ↗</a></section>`;
 document.querySelector('.project-cover')?.style.setProperty('view-transition-name','project-art');
 document.title=`${a?a.name:parts[1]==='work'?'作品索引':parts[1]==='project'?(works.find(w=>w.n===parts[2])?.title||'作品'):parts[1]==='about'?'关于我':'首页'} — 白建峰 · Mind Atlas`;
 window.scrollTo({top:0,behavior:'instant'});const stopParticles=particles(); const galaxy=main.querySelector('.universe-home canvas');const stopGalaxy=galaxy?createUniverse(galaxy):()=>{};
 document.querySelector('.scroll-note')?.addEventListener('click',e=>{e.preventDefault();document.querySelector('#selectedWork').scrollIntoView({behavior:reduced?'instant':'smooth'});});
 document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const items=id==='all'?works:works.filter(w=>w.ability===id);document.querySelector('#workGrid').innerHTML=items.map(w=>card(workMeta(w),'work')).join('');document.querySelector('#filterCount').textContent=`${items.length} 件作品`;}));
 const universeHost=main.querySelector('.universe-home');const stopCore=universeHost?createMindCore(universeHost):()=>{};const stopGravity=universeHost?gravityScene(universeHost):()=>{};const stopOrbit=exploreOrbit(main.querySelector('.orbit-stage'));const stopUI=enhanceUI(main,abilities,route);const stopExhibition=mountExhibition(main);cleanup=()=>{stopExhibition();stopParticles();stopGalaxy();stopCore();stopGravity();stopOrbit();stopUI();};
 if(route!=='/')main.focus({preventScroll:true});
}
document.querySelector('#menuAbilities').innerHTML=abilities.map(a=>`<a href="#/ability/${a.id}">${a.n} / ${a.name} ↗</a>`).join('');
document.querySelector('#menuOpen').addEventListener('click',()=>{dialog.showModal();document.body.classList.add('menu-open');});
document.querySelector('#menuClose').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>document.body.classList.remove('menu-open'));
dialog.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>dialog.close()));
addEventListener('hashchange',()=>navigateEffect(render));render();
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();});






// Use the actual selected cover as the shared element for a continuous project entry.
document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#/project/"]');if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const cover=link.querySelector('.orbit-cover,.project-art');if(!cover)return;document.querySelectorAll('[data-shared-cover]').forEach(el=>{el.style.viewTransitionName='';el.removeAttribute('data-shared-cover');});cover.style.viewTransitionName='project-art';cover.dataset.sharedCover='true';document.documentElement.dataset.projectEntry='true';});








const viewer=document.createElement('dialog');viewer.className='image-viewer';viewer.setAttribute('aria-label','作品大图');viewer.innerHTML='<button class="viewer-close" aria-label="关闭大图">关闭 ×</button><img alt=""><p></p>';document.body.append(viewer);viewer.querySelector('img').decoding='async';viewer.addEventListener('close',()=>viewer.querySelector('img').removeAttribute('src'));viewer.querySelector('button').addEventListener('click',()=>viewer.close());viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});document.addEventListener('click',e=>{const button=e.target.closest('[data-full-image]');if(!button)return;viewer.querySelector('img').src=button.dataset.fullImage;viewer.querySelector('img').alt=button.dataset.imageCaption;viewer.querySelector('p').textContent=button.dataset.imageCaption;viewer.showModal();});




main.addEventListener('play',event=>{if(event.target.tagName!=='VIDEO')return;main.querySelectorAll('video').forEach(video=>{if(video!==event.target)video.pause();});},true);main.addEventListener('error',event=>{const video=event.target.tagName==='VIDEO'?event.target:event.target.closest?.('video');if(video)video.closest('.video-item')?.querySelector('.video-error')?.removeAttribute('hidden');},true);
