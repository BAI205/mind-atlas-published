const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const regions=['think','research','organize','express','execute'];
export function createMindCore(host){
 const core=host.querySelector('.mind-core');if(!core)return()=>{};
 const canvas=document.createElement('canvas');canvas.className='mind-filaments';canvas.setAttribute('aria-hidden','true');core.replaceChildren(canvas);const ctx=canvas.getContext('2d');if(!ctx)return()=>{};
 const controller=new AbortController(),signal=controller.signal;let w=240,h=210,frame=0,last=0,time=0,visible=true,disposed=false,active=-1,strength=0;const heat=new Float32Array(5);
 const paths=Array.from({length:30},(_,j)=>Array.from({length:105},(_,k)=>{const u=k/104*Math.PI*2,layer=j/29-.5,r=54+9*Math.cos(u*3+layer*.7)+layer*14;return{x:r*Math.cos(u),y:(39+layer*8)*Math.sin(u)+8*Math.sin(u*3+layer),z:17*Math.sin(u*2)+layer*28,group:j%5};}));
 function resize(){const r=core.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const dpr=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw(0);}
 function glow(x,y,r,alpha){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(135,187,255,'+alpha+')');g.addColorStop(1,'rgba(91,130,229,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
 function draw(dt){ctx.clearRect(0,0,w,h);const breath=1+Math.sin(time*.72)*.035,scale=Math.min(w/220,h/190)*breath,cx=w/2,cy=h/2;strength+=(Number(active>=0)-strength)*Math.min(1,dt*6+(reduced?1:0));for(let i=0;i<5;i++)heat[i]+=(Number(i===active)-heat[i])*Math.min(1,dt*7+(reduced?1:0));const yaw=-.34+Math.sin(time*.16)*.12,pitch=.22;glow(cx,cy,Math.min(w,h)*.43,.035+strength*.025);
 const project=p=>{const x=p.x*Math.cos(yaw)+p.z*Math.sin(yaw),z=-p.x*Math.sin(yaw)+p.z*Math.cos(yaw),y=p.y*Math.cos(pitch)-z*Math.sin(pitch),zz=p.y*Math.sin(pitch)+z*Math.cos(pitch),perspective=2.5/(2.5-zz/100);return{x:cx+(x*.96+y*.12)*scale*perspective,y:cy+(y-x*.15)*scale*perspective,z:zz};};
 // The broad form stays calm; only a small section of a fold brightens in response.
 paths.map((path,j)=>({points:path.map(project),j})).sort((a,b)=>a.points[0].z-b.points[0].z).forEach(({points,j})=>{
 const group=j%5;for(let k=1;k<points.length;k++){const p=points[k-1],q=points[k],depth=Math.max(.15,Math.min(1,(q.z+45)/90)),center=(group+1)*.14,dist=Math.abs(k/104-center),local=Math.exp(-dist*dist/.012)*heat[group],alpha=.08+depth*.18+local*.52;
 ctx.strokeStyle=local>.15?'rgba(189,226,255,'+alpha+')':'rgba(122,156,218,'+alpha+')';ctx.lineWidth=.45+depth*.35+local*.55;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();if(local>.35&&k%5===0)glow(q.x,q.y,7,local*.09);}
 if(j%5===0){const phase=reduced?.4:(time*.055+j*.071)%1,index=Math.min(103,Math.floor(phase*104)),p=points[index];ctx.fillStyle='rgba(174,216,255,'+(.35+heat[group]*.45)+')';ctx.beginPath();ctx.arc(p.x,p.y,1,0,Math.PI*2);ctx.fill();glow(p.x,p.y,7,.09+heat[group]*.08);}
 });
 }
 function tick(now){if(disposed)return;if(last&&now-last<32){frame=requestAnimationFrame(tick);return;}const dt=last?Math.min((now-last)/1000,.04):0;last=now;time+=dt;draw(dt);frame=requestAnimationFrame(tick);}
 function schedule(){cancelAnimationFrame(frame);last=0;if(!document.hidden&&visible&&!disposed&&!reduced)frame=requestAnimationFrame(tick);else if(reduced&&!disposed)draw(0);}
 let hovered=null,focused=null;const sync=()=>{const card=hovered||focused;active=card?regions.indexOf(card.dataset.ability):-1;core.classList.toggle('is-signalling',active>=0);if(reduced)draw(0);};
 host.querySelectorAll('.orbit-card').forEach(card=>{card.addEventListener('pointerenter',()=>{hovered=card;sync();},{signal});card.addEventListener('pointerleave',()=>{if(hovered===card)hovered=null;sync();},{signal});card.addEventListener('focus',()=>{focused=card;sync();},{signal});card.addEventListener('blur',()=>{if(focused===card)focused=null;sync();},{signal});});
 const ro=new ResizeObserver(resize);ro.observe(core);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();});io.observe(core);document.addEventListener('visibilitychange',schedule,{signal});resize();schedule();return()=>{disposed=true;cancelAnimationFrame(frame);controller.abort();ro.disconnect();io.disconnect();canvas.remove();};
}

