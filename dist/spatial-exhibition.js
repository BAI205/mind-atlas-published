import {thumbnails,fullAssets,works} from './works.js?v=images-20261214';
import {imageTag} from './image-assets.js?v=images-20261214';

export function exhibitionPage(w,back,videoHTML){
 const next=works[(works.indexOf(w)+1)%works.length];
 return `<article class="spatial-project spatial-${w.kind}" data-work="${w.n}"><section class="spatial-room"><div class="spatial-sticky">
 <img class="spatial-haze" src="${thumbnails[w.cover]}" decoding="async" alt="" aria-hidden="true"><div class="spatial-grid" aria-hidden="true"></div><div class="spatial-light" aria-hidden="true"></div>
 <header class="spatial-heading"><a href="${back}">返回作品</a><span>${w.type}</span><h1>${w.title}</h1></header>
 <div class="spatial-field" aria-label="可拖动的作品空间">${w.gallery.map(([key,label],i)=>`<button class="spatial-piece piece-${i}" data-piece="${i}" data-full-image="${fullAssets[key]}" data-image-caption="${label}" aria-label="${label}，点击放大，方向键移动"><span class="spatial-mount">${imageTag(key,label,{sizes:'(max-width: 700px) 70vw, 460px',loading:'eager'})}<span class="spatial-piece-label">${label}<i>＋</i></span></span></button>`).join('')}</div>
 <div class="spatial-dock"><span>拖动画面 · 滚动展开</span><div>${w.videos?.length?'<button class="spatial-play" data-cinema-open><i aria-hidden="true">▶</i> 播放作品</button>':''}<button class="spatial-reset" aria-label="复原作品位置" title="复原作品位置">复原位置</button></div></div>
 </div></section><section class="spatial-details"><div><span class="eyebrow">${w.type}</span><h2>${w.title}</h2><p>${w.summary}</p></div><dl><div><dt>展示重点</dt><dd>${w.facts.join(' · ')}</dd></div>${w.tools?`<div><dt>制作工具</dt><dd>${w.tools}</dd></div>`:''}</dl></section><nav class="spatial-end" aria-label="继续探索"><a href="#/work">全部作品</a><a href="#/project/${next.n}?from=work"><span>下一件作品</span><strong>${next.title}</strong></a></nav>
 ${w.videos?.length?`<dialog class="spatial-cinema" aria-label="${w.title} · 影像放映"><header><span>${w.title}</span><button data-cinema-close aria-label="关闭放映">关闭 ×</button></header>${videoHTML}</dialog>`:''}</article>`;
}

export function mountExhibition(main){
 const root=main.querySelector('.spatial-project');if(!root)return ()=>{};
 const abort=new AbortController(),signal=abort.signal;
 const on=(el,type,fn,options={})=>el.addEventListener(type,fn,{...options,signal});
 const room=root.querySelector('.spatial-room'),field=root.querySelector('.spatial-field'),light=root.querySelector('.spatial-light');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ui=root.classList.contains('spatial-ui');
 // Every artifact stays present; inertia and perspective move the actual work.
 const placements=ui?[[0,0,0,1],[-.30,.03,-8,.83],[.30,-.01,8,.83],[.12,.23,4,.68]]:[[0,.04,-3,1],[-.31,-.12,-9,.73],[.31,.09,8,.76],[.20,-.17,5,.65]];
 const pieces=[...root.querySelectorAll('.spatial-piece')].map((el,i)=>({el,i,p:placements[i%placements.length],x:0,y:0,vx:0,vy:0,hover:false}));
 let frame=0,last=0,visible=true,drag=null,mx=0,my=0,tx=0,ty=0,spread=0,suppress=false,suppressTimer=0;
 const cinema=root.querySelector('.spatial-cinema');
 function paint(t=0,dt=1){
  const width=field.clientWidth,height=field.clientHeight,mobile=width<650;
  mx+=(tx-mx)*.065;my+=(ty-my)*.065;
  pieces.forEach(s=>{
   const [px,py,angle,scale]=s.p,active=drag?.s===s;
   if(!active){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=Math.pow(.92,dt);s.vy*=Math.pow(.92,dt);}
   // Keep dragged artifacts within reach even after a viewport change.
   const bx=px*width*(1+spread*.32),by=py*height+spread*(s.i%2? -1:1)*height*.16;
   const limitX=Math.max(20,width/2-s.el.offsetWidth*scale*.53-14),limitY=height*.36;
   s.x=Math.max(-limitX-bx,Math.min(limitX-bx,s.x));s.y=Math.max(-limitY-by,Math.min(limitY-by,s.y));
   const float=reduce?0:Math.sin(t*.0006+s.i*1.8)*(mobile?4:9),depth=s.i===0?20:9;
   s.el.style.transform=`translate3d(${bx+s.x+mx*depth}px,${by+s.y+float+my*depth}px,${s.hover||active?55:0}px) rotateX(${-my*3}deg) rotateY(${mx*4}deg) rotate(${angle+(reduce?0:mx*2)}deg) scale(${scale*(s.hover||active?1.045:1)})`;
   s.el.style.zIndex=active?'12':s.hover?'10':String(5-s.i);
  });
  light.style.transform=`translate(${mx*45}px,${my*30}px)`;
 }
 function tick(t){frame=0;paint(t,Math.min(2,(t-(last||t))/16.67));last=t;if(visible&&!document.hidden&&!reduce)frame=requestAnimationFrame(tick);}
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
 on(field,'pointermove',e=>{if(!drag){const r=field.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2;if(reduce){tx=ty=0;}wake();return;}
  if(drag.id!==e.pointerId)return;const now=performance.now(),dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;
  if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>7)drag.moved=true;
  drag.s.x+=dx;drag.s.y+=dy;const elapsed=Math.max(8,now-drag.time);drag.s.vx=reduce?0:Math.max(-20,Math.min(20,dx*16.67/elapsed));drag.s.vy=reduce?0:Math.max(-20,Math.min(20,dy*16.67/elapsed));drag.lastX=e.clientX;drag.lastY=e.clientY;drag.time=now;paint(now);wake();
 });
 on(field,'pointerleave',()=>{tx=ty=0;wake();});
 pieces.forEach(s=>{
  on(s.el,'pointerenter',()=>{s.hover=true;wake();});on(s.el,'pointerleave',()=>{s.hover=false;wake();});
  on(s.el,'pointerdown',e=>{if(e.button!==0||drag)return;drag={s,id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,time:performance.now(),moved:false};s.vx=s.vy=0;s.el.setPointerCapture(e.pointerId);s.el.classList.add('is-held');});
  on(s.el,'keydown',e=>{const delta={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]}[e.key];if(!delta)return;e.preventDefault();s.x+=delta[0];s.y+=delta[1];paint();wake();});
 });
 function release(e){if(!drag||drag.id!==e.pointerId)return;drag.s.el.classList.remove('is-held');if(drag.moved){suppress=true;clearTimeout(suppressTimer);suppressTimer=setTimeout(()=>suppress=false,350);}drag=null;wake();}
 on(field,'pointerup',release);on(field,'pointercancel',release);
 on(field,'click',e=>{if(suppress){e.stopPropagation();e.preventDefault();suppress=false;}}, {capture:true});
 const scroll=()=>{const r=room.getBoundingClientRect();spread=Math.max(0,Math.min(1,-r.top/Math.max(1,room.offsetHeight-innerHeight)));if(reduce)paint();wake();};
 on(window,'scroll',scroll,{passive:true});on(window,'resize',()=>{scroll();paint();});
 on(root.querySelector('.spatial-reset'),'click',()=>{pieces.forEach(s=>{s.x=s.y=s.vx=s.vy=0;});tx=ty=0;paint();wake();});
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;last=0;}},{threshold:0});observer.observe(field);
 on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;}else wake();});
 if(cinema){
  on(root.querySelector('[data-cinema-open]'),'click',()=>{cinema.showModal();document.body.classList.add('cinema-open');visible=false;cancelAnimationFrame(frame);frame=0;});
  on(cinema.querySelector('[data-cinema-close]'),'click',()=>cinema.close());
  on(cinema,'click',e=>{if(e.target===cinema)cinema.close();});
  on(cinema,'close',()=>{cinema.querySelectorAll('video').forEach(v=>v.pause());document.body.classList.remove('cinema-open');visible=true;wake();});
 }
 scroll();paint();wake();
 return ()=>{abort.abort();observer.disconnect();cancelAnimationFrame(frame);clearTimeout(suppressTimer);cinema?.close();document.body.classList.remove('cinema-open');};
}
