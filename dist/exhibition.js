import {assets,works} from './works.js?v=images-20261214';

export function exhibitionPage(w,back,videoHTML){
 const film=w.kind==='film'||w.kind==='sound';
 const galleryLabel={brand:'视觉系统',ui:'界面探索',film:'场景与角色',sound:'视觉切片'}[w.kind];
 const tabs=[['gallery',galleryLabel],...(w.videos?.length?[['film','影像演示']]:[]),['info','作品信息']];
 const initial=film?'film':'gallery';
 const next=works[(works.indexOf(w)+1)%works.length];
 return `<article class="exhibition exhibition-${w.kind}" data-work="${w.n}">
 <img class="exhibition-atmosphere" src="${assets[w.cover]}" alt="" aria-hidden="true">
 <header class="exhibition-heading"><a class="exhibition-back" href="${back}">返回作品</a><span>${w.type}</span><h1>${w.title}</h1></header>
 <div class="exhibition-toolbar"><div role="tablist" aria-label="作品展示方式">${tabs.map(([id,label])=>`<button role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${id===initial}" tabindex="${id===initial?0:-1}" data-exhibit-tab="${id}">${label}</button>`).join('')}</div></div>
 <section class="exhibition-panel" id="panel-gallery" role="tabpanel" aria-labelledby="tab-gallery" ${initial==='gallery'?'':'hidden'}>
 <div class="exhibit-stage" tabindex="0" aria-label="作品图片，使用左右方向键切换">
 <div class="exhibit-orbit" aria-hidden="true"></div><button class="exhibit-image" data-full-image="${assets[w.gallery[0][0]]}" data-image-caption="${w.gallery[0][1]}" aria-label="放大查看：${w.gallery[0][1]}"><img src="${assets[w.gallery[0][0]]}" alt="${w.gallery[0][1]}" draggable="false"><span class="exhibit-zoom">放大查看 ＋</span></button>
 <button class="exhibit-step exhibit-prev" data-step="-1" aria-label="上一张">‹</button><button class="exhibit-step exhibit-next" data-step="1" aria-label="下一张">›</button>
 </div><div class="exhibit-caption" aria-live="polite"><span data-exhibit-caption>${w.gallery[0][1]}</span><span data-exhibit-count>1 / ${w.gallery.length}</span></div>
 <div class="exhibit-thumbnails" aria-label="选择作品画面">${w.gallery.map(([key,label],i)=>`<button data-exhibit-image="${i}" aria-pressed="${i===0}"><img src="${assets[key]}" alt="" loading="lazy"><span>${label}</span></button>`).join('')}</div></section>
 ${w.videos?.length?`<section class="exhibition-panel exhibition-cinema" id="panel-film" role="tabpanel" aria-labelledby="tab-film" ${initial==='film'?'':'hidden'}>${w.videos.length>1?`<div class="exhibit-film-picker" aria-label="选择演示视频">${w.videos.map((v,i)=>`<button data-exhibit-film="${i}" aria-pressed="${i===0}">${v.title}</button>`).join('')}</div>`:''}${videoHTML}</section>`:''}
 <section class="exhibition-panel exhibition-info" id="panel-info" role="tabpanel" aria-labelledby="tab-info" hidden><span class="eyebrow">关于作品</span><p>${w.summary}</p><dl><div><dt>展示重点</dt><dd>${w.facts.join(' · ')}</dd></div>${w.tools?`<div><dt>制作工具</dt><dd>${w.tools}</dd></div>`:''}</dl></section>
 <nav class="exhibition-end" aria-label="继续探索"><a href="#/work">全部作品</a><a href="#/project/${next.n}?from=work"><span>下一件作品</span><strong>${next.title}</strong></a></nav></article>`;
}

export function mountExhibition(main){
 const root=main.querySelector('.exhibition');if(!root)return ()=>{};
 const w=works.find(w=>w.n===root.dataset.work),controller=new AbortController();
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tabs=[...root.querySelectorAll('[role=tab]')];let index=0,animation=null,pointer=null,suppressClick=false,suppressTimer;
 function selectTab(tab){root.querySelectorAll('video').forEach(v=>v.pause());tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',active);t.tabIndex=active?0:-1;root.querySelector('#panel-'+t.dataset.exhibitTab).hidden=!active;});}
 tabs.forEach((tab,i)=>{on(tab,'click',()=>selectTab(tab));on(tab,'keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();selectTab(tabs[n]);tabs[n].focus();});});
 const stage=root.querySelector('.exhibit-stage'),imageButton=root.querySelector('.exhibit-image'),img=imageButton.querySelector('img');
 function selectImage(n){index=(n+w.gallery.length)%w.gallery.length;const [key,label]=w.gallery[index];animation?.cancel();img.src=assets[key];img.alt=label;imageButton.dataset.fullImage=assets[key];imageButton.dataset.imageCaption=label;imageButton.setAttribute('aria-label','放大查看：'+label);root.querySelector('[data-exhibit-caption]').textContent=label;root.querySelector('[data-exhibit-count]').textContent=`${index+1} / ${w.gallery.length}`;root.querySelectorAll('[data-exhibit-image]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.exhibitImage)===index));if(!reduced)animation=img.animate([{opacity:.2,transform:'translateY(12px) scale(.985)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});}
 root.querySelectorAll('[data-exhibit-image]').forEach(b=>on(b,'click',()=>selectImage(Number(b.dataset.exhibitImage))));
 root.querySelectorAll('[data-step]').forEach(b=>on(b,'click',()=>selectImage(index+Number(b.dataset.step))));
 on(stage,'keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selectImage(index+(e.key==='ArrowRight'?1:-1));}});
 on(imageButton,'pointerdown',e=>{if(e.button!==0)return;pointer={x:e.clientX,y:e.clientY,id:e.pointerId};imageButton.setPointerCapture(e.pointerId);});
 on(imageButton,'pointerup',e=>{if(!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){suppressClick=true;clearTimeout(suppressTimer);suppressTimer=setTimeout(()=>suppressClick=false,350);selectImage(index+(dx<0?1:-1));}});
 on(imageButton,'pointercancel',()=>pointer=null);
 on(imageButton,'click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}});
 const films=[...root.querySelectorAll('.video-item')];films.forEach((f,i)=>f.hidden=i!==0);
 root.querySelectorAll('[data-exhibit-film]').forEach(b=>on(b,'click',()=>{films.forEach((f,i)=>{f.querySelector('video').pause();f.hidden=i!==Number(b.dataset.exhibitFilm);});root.querySelectorAll('[data-exhibit-film]').forEach(t=>t.setAttribute('aria-pressed',t===b));}));
 return ()=>{controller.abort();animation?.cancel();clearTimeout(suppressTimer);};
}
