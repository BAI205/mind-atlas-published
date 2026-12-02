import { recallAbility, rememberAbility, readRoute } from './navigation.js';
import { createBrainRelief } from './brain-relief.js';
import { waterTrail } from './water-trail.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let transition;
export function navigateEffect(render){
 clearTimeout(transition);
 if(document.documentElement.dataset.projectEntry){delete document.documentElement.dataset.projectEntry;if(!reduce&&document.startViewTransition){document.startViewTransition(()=>{render();document.body.classList.remove('routing');});}else{render();}return;}
 if(reduce){render();return;}
 const path=readRoute(location.hash).path;const link=[...document.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')==='#'+path);const name=link?.querySelector('strong')?.textContent||link?.textContent;
 const curtain=document.querySelector('.route-curtain>span');curtain.textContent=path.startsWith('/ability/')&&name?name.trim():'mind atlas';
 document.body.classList.add('routing');
 transition=setTimeout(()=>{try{render();}finally{document.body.classList.remove('routing');}},320);
}
export function enhanceUI(main,abilities,route){
 const controller=new AbortController(),signal=controller.signal,observers=[];
 const on=(el,type,fn)=>el?.addEventListener(type,fn,{signal});
 let frame=0,stopWater=()=>{},relief=null;
 const progress=document.querySelector('#scrollProgress');
 const scroll=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?scrollY/max:0})`;document.querySelector('.header').classList.toggle('scrolled',scrollY>40);};
 on(window,'scroll',scroll);scroll();
 const targets=main.querySelectorAll('.section-heading,.section-top,.method>div,.method ol,.related-grid,.about-body,.project-story>section,.next-capability,.footer');
 if(!reduce&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.08});targets.forEach(el=>{el.classList.add('reveal');observer.observe(el);});observers.push(observer);}
 main.querySelectorAll('.method li').forEach((li,i)=>{
 const title=li.querySelector('h3').textContent,description=li.querySelector('p').textContent;
 li.innerHTML=`<details ${i===0?'open':''}><summary><span>0${i+1}</span><h3>${title}</h3><i>＋</i></summary><div class="step-body"><p>${description}</p><span class="step-label">PROCESS / ${String(i+1).padStart(2,'0')}</span></div></details>`;
 });
 const story=main.querySelector('.project-story');
 if(story){const sections=[...story.children];const nav=document.createElement('nav');nav.className='story-nav';nav.setAttribute('aria-label','项目章节');nav.innerHTML=sections.map((s,i)=>`<button data-section="${i}">${String(i+1).padStart(2,'0')} ${s.querySelector('h2').textContent}</button>`).join('');story.before(nav);
 on(nav,'click',e=>{const button=e.target.closest('button');if(button)sections[+button.dataset.section].scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'});});
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)nav.querySelectorAll('button').forEach((b,i)=>{if(sections[i]===e.target)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});}),{rootMargin:'-15% 0px -55% 0px'});sections.forEach(s=>observer.observe(s));observers.push(observer);
 }
 const hero=main.querySelector('.hero');
 if(hero){
  stopWater=waterTrail(hero);
  const art=hero.querySelector('.hero-art'),dock=hero.querySelector('.ability-dock'),points=hero.querySelector('#brainPoints');
  // Keep a dimmed silhouette and cross-fade sharp copies through regional masks.
  // All copies share the base image's contain geometry, so details stay aligned.
  const baseImage=art.querySelector('img');
  baseImage.classList.add('brain-base');
  const focusLayers=abilities.map(a=>{
   const layer=baseImage.cloneNode();layer.className='brain-focus';layer.alt='';layer.setAttribute('aria-hidden','true');
   layer.style.setProperty('--region-x',`${a.x}%`);layer.style.setProperty('--region-y',`${a.y}%`);
   art.insertBefore(layer,art.querySelector('canvas'));return layer;
  });
  const light=document.createElement('div');light.className='brain-light';light.setAttribute('aria-hidden','true');art.append(light);
  const imagery={think:'决策节点 · 聚合线索，形成方向',research:'记忆回路 · 连接信息，积累理解',organize:'连接纤维 · 协调不同节点',express:'信号传递 · 让想法被理解',execute:'反馈回路 · 根据结果不断调整'};
  const panel=document.createElement('div');panel.className='map-connection';panel.innerHTML='<p id="structureMeaning"></p><p id="abilityEvidence"></p><a class="map-enter" id="exploreAbility">查看这项能力</a><p class="map-note">以神经连接与反馈作为能力的艺术隐喻</p>';hero.querySelector('.hero-caption').append(panel);
  hero.querySelector('.home-instruction').textContent='选择一个区域，了解能力与作品的联系';
  hero.querySelectorAll('.ability-dock small').forEach(el=>el.remove());
  let active=0;
  const select=index=>{active=(index+abilities.length)%abilities.length;const a=abilities[active];hero.dataset.active=a.id;rememberAbility(a.id);hero.querySelector('#activeName').textContent=a.name;hero.querySelector('#activeShort').textContent=a.short;hero.querySelector('#structureMeaning').textContent=imagery[a.id];hero.querySelector('#abilityEvidence').textContent='作品证据：'+a.evidence.join(' / ');hero.querySelector('#exploreAbility').href='#/ability/'+a.id;hero.querySelector('#exploreAbility').textContent='查看'+a.name;relief?.select(a);art.style.setProperty('--focus-x',a.x+'%');art.style.setProperty('--focus-y',a.y+'%');focusLayers.forEach((layer,i)=>layer.classList.toggle('is-selected',i===active));dock.querySelectorAll('a').forEach((link,i)=>(link.classList.toggle('active',i===active),link.setAttribute('aria-pressed',String(i===active))));points.querySelectorAll('a').forEach((link,i)=>(link.classList.toggle('active',i===active),link.setAttribute('aria-pressed',String(i===active))));};
  relief=createBrainRelief(hero,art,baseImage);
  select(Math.max(0,abilities.findIndex(a=>a.id===recallAbility())));
  for(const container of [dock,points])container.querySelectorAll('a').forEach((link,i)=>{on(link,'pointerenter',()=>select(i));on(link,'focus',()=>select(i));link.setAttribute('role','button');link.setAttribute('aria-label','选择'+abilities[i].name);on(link,'click',e=>{e.preventDefault();select(i);});on(link,'keydown',e=>{if(e.key===' '){e.preventDefault();select(i);}});});
  if(!reduce && !relief){let tx=0,ty=0,x=0,y=0,visible=true;
   on(hero,'pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();tx=(e.clientX/r.width-.5)*24;ty=((e.clientY-r.top)/r.height-.5)*16;});on(hero,'pointerleave',()=>{tx=ty=0;});
   const tick=t=>{if(visible&&!document.hidden){x+=(tx-x)*.045;y+=(ty-y)*.045;art.style.transform=`translate3d(${x}px,${y+Math.sin(t*.0006)*5}px,0)`;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
   const observer=new IntersectionObserver(([e])=>visible=e.isIntersecting);observer.observe(hero);observers.push(observer);
  }
 }
 // Header labels roll once on hover, while preserving one accessible label.
 document.querySelectorAll('.contact-pill,.line-link').forEach(el=>{if(el.querySelector('.roll'))return;const label=el.textContent;el.textContent='';const wrap=document.createElement('span');wrap.className='roll';const top=document.createElement('span');top.textContent=label;const copy=top.cloneNode(true);copy.setAttribute('aria-hidden','true');wrap.append(top,copy);el.append(wrap);});
 return ()=>{controller.abort();cancelAnimationFrame(frame);stopWater();relief?.dispose();observers.forEach(o=>o.disconnect());};
}





