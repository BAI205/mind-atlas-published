import {works,fullAssets} from './works.js?v=images-20261214';
import {imageTag} from './image-assets.js?v=images-20261214';
const previewFor=w=>w.videos?.length?'./assets/previews/'+w.videos[0].src.split('/').pop():'';
function picture(w,key,label,preview=false){return `<span class="ribbon-art project-art">${imageTag(key,label,{sizes:'(max-width: 700px) 85vw, 650px',loading:'eager'})}${preview&&previewFor(w)?`<video data-preview="${previewFor(w)}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`:''}</span>`;}
function ribbon(items){return `<div class="ribbon-stage" tabindex="0" aria-label="拖动浏览作品，或使用左右方向键"><div class="ribbon-track">${items.join('')}</div></div>`;}
function wallItem(w,key,label,isWork=false){return `<figure class="archive-item ${w.kind}-item">${isWork?`<a href="#/project/${w.n}?from=work" aria-label="查看${w.title}">`:`<button data-full-image="${fullAssets[key]}" data-image-caption="${label}" aria-label="放大查看：${label}">`}${imageTag(key,label,{sizes:'(max-width: 700px) 90vw, 42vw'})}${isWork?'</a>':'</button>'}<figcaption><span>${label}</span>${isWork?`<small>${w.type}</small>`:''}</figcaption></figure>`;}
export function referenceWorkPage(){return `<article class="reference-gallery reference-index"><section class="ribbon-room"><div class="ribbon-sticky"><header class="ribbon-heading"><span>白建峰 / SELECTED WORK</span><h1>作品</h1><a href="#work-wall" data-wall-link>浏览作品墙</a></header>${ribbon(works.map(w=>`<a class="ribbon-piece ribbon-${w.kind}" data-work="${w.n}" href="#/project/${w.n}?from=work">${picture(w,w.cover,w.title,true)}<span class="ribbon-label"><strong>${w.title}</strong><small>${w.type}</small></span></a>`))}<div class="ribbon-bottom"><span>横向拖动 · 向下滚动</span><span class="ribbon-current" aria-live="polite">${works[0].title}</span></div></div></section><section class="reference-wall" id="work-wall"><header><h2>作品墙</h2><span>白建峰 · 数字媒体设计</span></header><div class="archive-columns">${works.map(w=>wallItem(w,w.cover,w.title,true)).join('')}</div></section></article>`;}
export function exhibitionPage(w,back,videoHTML){return `<article class="reference-gallery reference-detail detail-${w.kind}" data-work="${w.n}"><section class="ribbon-room"><div class="ribbon-sticky"><header class="ribbon-heading"><a href="${back}">返回作品</a><span>${w.type}</span><h1>${w.title}</h1></header>${ribbon(w.gallery.map(([key,label],i)=>`<button class="ribbon-piece ribbon-${w.kind}" data-full-image="${fullAssets[key]}" data-image-caption="${label}" aria-label="放大查看：${label}">${picture(w,key,label,i===0)}<span class="ribbon-label"><strong>${label}</strong></span></button>`))}<div class="ribbon-bottom"><span>拖动画面 · 向下展开</span><div>${w.videos?.length?'<button data-cinema-open>▶ 播放影片</button>':''}<button data-wall-link>查看细节</button></div></div></div></section><section class="reference-wall" id="work-wall"><header><h2>画面与细节</h2><p>${w.summary}</p></header><div class="archive-columns">${w.gallery.map(([key,label])=>wallItem(w,key,label)).join('')}</div><details class="reference-credits"><summary>作品信息</summary><p>${w.facts.join(' · ')}</p>${w.tools?`<p>${w.tools}</p>`:''}</details></section><nav class="reference-next"><span>继续探索</span><a href="#/project/${works[(works.indexOf(w)+1)%works.length].n}?from=work">${works[(works.indexOf(w)+1)%works.length].title}</a><a href="#/work">全部作品</a></nav>${w.videos?.length?`<dialog class="reference-cinema" aria-label="${w.title} · 放映"><header><span>${w.title}</span><button data-cinema-close aria-label="关闭放映">关闭 ×</button></header>${videoHTML}</dialog>`:''}</article>`;}

export function mountExhibition(main){
 const root=main.querySelector('.reference-gallery');if(!root)return ()=>{};
 const controller=new AbortController(),on=(el,type,fn,options={})=>el.addEventListener(type,fn,{...options,signal:controller.signal});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,room=root.querySelector('.ribbon-room'),stage=root.querySelector('.ribbon-stage'),pieces=[...root.querySelectorAll('.ribbon-piece')];
 let width=0,gap=0,position=0,velocity=0,scrollOffset=0,prevScroll=0,last=0,frame=0,visible=true,drag=null,hoverX=0,hoverY=0,mx=0,my=0,suppress=false,suppressTimer=0,idle=0,active=-1;
 const cinema=root.querySelector('dialog');
 const mod=(n,m)=>(n%m+m)%m;
 function measure(){width=pieces[0].offsetWidth;gap=width+(innerWidth<700?26:70);}
 function draw(t,dt=1){
  if(!drag){position+=velocity*dt;velocity*=Math.pow(.90,dt);if(t-idle>160&&Math.abs(velocity)<2){const target=Math.round((position+scrollOffset)/gap)*gap-scrollOffset;position+=(target-position)*.07*dt;}}
  mx+=(hoverX-mx)*.06;my+=(hoverY-my)*.06;
  const total=gap*pieces.length,center=position+scrollOffset,nearest=mod(Math.round(center/gap),pieces.length);
  pieces.forEach((el,i)=>{const x=mod(i*gap-center+total/2,total)-total/2,d=x/gap;
   const arc=Math.min(160,d*d*28),rotation=Math.max(-22,Math.min(22,d*8));
   el.style.transform=`translate3d(${x+mx*10}px,${arc+my*7}px,0) rotate(${rotation}deg) skewX(${reduced?0:Math.max(-2,Math.min(2,-velocity*.045))}deg) scale(${1-Math.min(.15,Math.abs(d)*.07)})`;
   el.style.zIndex=String(20-Math.min(15,Math.round(Math.abs(d)*3)));el.classList.toggle('is-center',i===nearest);
  });
  if(nearest!==active){active=nearest;const label=root.querySelector('.ribbon-current');if(label)label.textContent=works[active].title;}
 }
 function tick(t){frame=0;draw(t,Math.min(2,(t-(last||t))/16.67));last=t;if(visible&&!document.hidden&&!reduced)frame=requestAnimationFrame(tick);}
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
 function pausePreviews(){root.querySelectorAll('[data-preview]').forEach(v=>{v.pause();v.classList.remove('is-playing');});}
 function preview(el){if(reduced||navigator.connection?.saveData)return;const v=el.querySelector('[data-preview]');if(!v)return;pausePreviews();if(!v.getAttribute('src'))v.src=v.dataset.preview;v.play().then(()=>{if(el.matches(':hover')||el.contains(document.activeElement))v.classList.add('is-playing');else v.pause();}).catch(()=>{});}
 pieces.forEach((el,i)=>{on(el,'pointerenter',()=>preview(el));on(el,'pointerleave',()=>{const v=el.querySelector('video');v?.pause();v?.classList.remove('is-playing');});on(el,'focus',()=>{const target=i*gap-scrollOffset;const total=gap*pieces.length;position+=mod(target-position+total/2,total)-total/2;velocity=0;draw(performance.now());wake();preview(el);});});
 on(stage,'pointerdown',e=>{if(e.button!==0||e.target.closest('button:not(.ribbon-piece)'))return;drag={id:e.pointerId,startX:e.clientX,x:e.clientX,time:performance.now(),moved:false};velocity=0;pausePreviews();});
 on(stage,'pointermove',e=>{const r=stage.getBoundingClientRect();hoverX=(e.clientX-r.left)/r.width-.5;hoverY=(e.clientY-r.top)/r.height-.5;if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,now=performance.now();if(!drag.moved&&Math.abs(e.clientX-drag.startX)>6){drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');}if(drag.moved)position-=dx;velocity=reduced?0:Math.max(-45,Math.min(45,-dx*16.67/Math.max(8,now-drag.time)));drag.x=e.clientX;drag.time=now;idle=now;draw(now);}wake();});
 function release(e){if(!drag||e.pointerId!==drag.id)return;if(drag.moved){suppress=true;clearTimeout(suppressTimer);suppressTimer=setTimeout(()=>suppress=false,350);}drag=null;idle=performance.now();stage.classList.remove('is-dragging');wake();}
 on(stage,'pointerup',release);on(stage,'pointercancel',release);
 on(stage,'click',e=>{if(suppress){e.preventDefault();e.stopPropagation();suppress=false;}},{capture:true});
 on(stage,'pointerleave',()=>{hoverX=hoverY=0;wake();});
 on(stage,'wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();position+=e.deltaX;idle=performance.now();draw(idle);wake();}},{passive:false});
 on(stage,'keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();position=(Math.round((position+scrollOffset)/gap)+(e.key==='ArrowRight'?1:-1))*gap-scrollOffset;velocity=0;draw(performance.now());wake();});
 function scroll(){const r=room.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/Math.max(1,room.offsetHeight-innerHeight)));scrollOffset=reduced?0:p*gap*(pieces.length-1);if(Math.abs(prevScroll-p)>.001){idle=performance.now();prevScroll=p;}if(reduced)draw(performance.now());wake();}
 root.querySelectorAll('[data-wall-link]').forEach(el=>on(el,'click',e=>{e.preventDefault();root.querySelector('.reference-wall').scrollIntoView({behavior:reduced?'instant':'smooth'});}));
 on(window,'scroll',scroll,{passive:true});on(window,'resize',()=>{measure();scroll();draw(performance.now());});
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;last=0;pausePreviews();}});observer.observe(stage);
 const reveals=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-revealed');reveals.unobserve(e.target);}}),{threshold:.08});root.querySelectorAll('.archive-item').forEach(el=>{el.classList.add('will-reveal');reveals.observe(el);});
 on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;pausePreviews();}else wake();});
 if(cinema){on(root.querySelector('[data-cinema-open]'),'click',()=>{pausePreviews();cinema.showModal();document.body.classList.add('cinema-open');cancelAnimationFrame(frame);frame=0;visible=false;cinema.querySelector('video')?.play().catch(()=>{});});on(cinema.querySelector('[data-cinema-close]'),'click',()=>cinema.close());on(cinema,'close',()=>{cinema.querySelectorAll('video').forEach(v=>v.pause());document.body.classList.remove('cinema-open');visible=true;wake();});}
 measure();scroll();draw(performance.now());wake();
 return ()=>{controller.abort();observer.disconnect();reveals.disconnect();cancelAnimationFrame(frame);clearTimeout(suppressTimer);pausePreviews();cinema?.close();document.body.classList.remove('cinema-open');};
}
