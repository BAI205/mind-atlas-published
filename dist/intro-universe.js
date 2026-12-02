import {createWaterField} from './intro-water-field.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function createUniverse(canvas){
 const isHome=canvas.parentElement.classList.contains('universe-home');if(isHome){Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});}const ctx=canvas.getContext('2d',{alpha:!isHome});if(!ctx)return()=>{};
 const host=canvas.parentElement;let w=1,h=1,dpr=1,raf=0,time=0,last=0,waterAccumulator=0,visible=true,disposed=false;
 let seed=947;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const mouse={x:-9999,y:-9999,px:0,py:0,tx:0,ty:0};const trail=[];const waterEnabled=host.id==='neuralIntro';const water=waterEnabled&&!reduced?createWaterField():null;
 const stars=Array.from({length:620},()=>({x:rand(),y:rand(),z:rand(),phase:rand()*6.28,heat:0}));
 const neurons=Array.from({length:115},(_,i)=>{const a=i*2.39996,r=Math.sqrt((i+.5)/115);return{x:Math.cos(a)*r,y:Math.sin(a)*r,z:rand(),phase:rand()*6.28,heat:0};});
 const edges=[];neurons.forEach((n,i)=>neurons.slice(i+1).forEach((m,j)=>{if(Math.hypot(n.x-m.x,n.y-m.y)<.33)edges.push([i,i+j+1]);}));
 function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.75);const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;ctx.setTransform(dpr,0,0,dpr,0,0);water?.resize(w,h);draw(0);}
 const move=e=>{const r=canvas.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;mouse.tx=(mouse.x/w-.5)*22;mouse.ty=(mouse.y/h-.5)*16;water?.push(mouse.x,mouse.y);if(!reduced&&trail.length<35)trail.push({x:mouse.x,y:mouse.y,life:1});if(reduced)draw(0);};
 function refract(x,y,depth=1){return water?water.refract(x,y,depth):{x,y};}
 const leave=()=>{water?.leave();mouse.x=mouse.y=-9999;mouse.tx=mouse.ty=0;};
 function halo(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
 function draw(dt){
 waterAccumulator+=dt;if(waterAccumulator>=1/30){water?.step(Math.min(waterAccumulator,.05));waterAccumulator=0;}ctx.globalCompositeOperation='source-over';if(isHome){ctx.fillStyle='#060914';ctx.fillRect(0,0,w,h);}else{ctx.clearRect(0,0,w,h);}mouse.px+=(mouse.tx-mouse.px)*.055;mouse.py+=(mouse.ty-mouse.py)*.055;
 const s=Math.min(w,h),cx=w*.52,cy=h*.48;ctx.globalCompositeOperation=isHome?'source-over':'screen';
 if(!isHome){halo(cx-s*.2+Math.sin(time*.08)*30,cy,s*.7,'#46336d40');halo(cx+s*.26,cy-s*.1,s*.5,'#17476535');}else{halo(cx+s*.24,cy,s*.42,'#15315a18');}
 const pts=neurons.map(n=>{const a=time*.018;return refract(cx+(n.x*Math.cos(a)-n.y*Math.sin(a))*s*.48+mouse.px*n.z,cy+(n.x*Math.sin(a)+n.y*Math.cos(a))*s*.34+mouse.py*n.z,.8+n.z*.4);});
 edges.forEach(([a,b],i)=>{const p=pts[a],q=pts[b],near=Math.max(0,1-Math.hypot((p.x+q.x)/2-mouse.x,(p.y+q.y)/2-mouse.y)/160);ctx.strokeStyle=`rgba(122,151,224,${.045+near*.3})`;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();if(i%3===0){const u=(time*.12+i*.317)%1;ctx.fillStyle=`rgba(169,208,255,${.22+near*.6})`;ctx.beginPath();ctx.arc(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u,1.1,0,7);ctx.fill();}});
 stars.forEach(p=>{const {x,y}=refract((p.x*w+time*(.3+p.z)*1.3+mouse.px*p.z+w)%w,p.y*h+mouse.py*p.z,.45+p.z*.8);const near=Math.max(0,1-Math.hypot(x-mouse.x,y-mouse.y)/115);p.heat=Math.max(near,p.heat-dt*.65);const tw=.6+.4*Math.sin(time*(.35+p.z)+p.phase);const alpha=.12+p.z*.38+tw*.14+p.heat*.4;ctx.fillStyle=`rgba(193,209,255,${alpha})`;ctx.beginPath();ctx.arc(x,y,.3+p.z*.9+p.heat*.8,0,7);ctx.fill();if(p.z>.8&&p.heat>.2){halo(x,y,12+p.heat*12,`rgba(126,164,255,${p.heat*.18})`);ctx.strokeStyle=`rgba(210,227,255,${p.heat*.55})`;ctx.lineWidth=.6;const r=3+p.heat*5;ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke();}});
 pts.forEach((p,i)=>{const n=neurons[i],near=Math.max(0,1-Math.hypot(p.x-mouse.x,p.y-mouse.y)/140);n.heat=Math.max(near,n.heat-dt*.55);ctx.fillStyle=`rgba(177,200,255,${.3+n.heat*.65})`;ctx.beginPath();ctx.arc(p.x,p.y,.7+n.z*.7+n.heat,0,7);ctx.fill();if(n.heat>.1)halo(p.x,p.y,8+n.heat*15,`rgba(123,156,255,${n.heat*.24})`);});
 for(let i=trail.length-1;i>=0;i--){const p=trail[i];p.life-=dt*.8;if(p.life<=0){trail.splice(i,1);continue;}halo(p.x,p.y,22,`rgba(110,155,255,${p.life*.035})`);}
 water?.paint(ctx);
 ctx.globalCompositeOperation='source-over';
 }
 function tick(now){if(disposed)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;time+=dt;draw(dt);raf=requestAnimationFrame(tick);}
 function schedule(){cancelAnimationFrame(raf);last=0;if(!disposed&&visible&&!document.hidden&&!reduced)raf=requestAnimationFrame(tick);}
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});io.observe(canvas);host.addEventListener('pointermove',move,{passive:true});host.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',schedule);resize();schedule();
 return()=>{disposed=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',schedule);};
}
export function enhanceOrbit(stage){
 if(!stage)return()=>{};const cards=[...stage.querySelectorAll('.orbit-position')];const narrow=matchMedia('(max-width:600px)');let frame=0,last=0,angle=0,speed=1,hover=false,focus=false,visible=true;
 function position(){if(narrow.matches){cards.forEach(c=>{c.style.cssText='';c.firstElementChild.style.transform='';});return;}cards.forEach((c,i)=>{const a=angle+i*Math.PI*2/cards.length-Math.PI/2,depth=(Math.sin(a)+1)/2;c.style.transform=`translate3d(${Math.cos(a)*320}px,${Math.sin(a)*215}px,0) scale(${.79+depth*.21})`;c.style.zIndex=String(Math.round(depth*100));c.style.opacity=String(.66+depth*.34);c.firstElementChild.style.transform='none';});}
 function tick(t){const dt=last?Math.min((t-last)/1000,.05):0;last=t;speed+=((hover||focus?0:1)-speed)*.08;angle+=dt*.055*speed;position();frame=requestAnimationFrame(tick);}
 function schedule(){cancelAnimationFrame(frame);last=0;position();if(!reduced&&!narrow.matches&&!document.hidden&&visible)frame=requestAnimationFrame(tick);}
 const enter=()=>{hover=true;},leave=()=>{hover=false;},focusin=()=>{focus=true;position();},focusout=e=>{focus=stage.contains(e.relatedTarget);};
 stage.addEventListener('pointerenter',enter);stage.addEventListener('pointerleave',leave);stage.addEventListener('focusin',focusin);stage.addEventListener('focusout',focusout);narrow.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();});io.observe(stage);schedule();
 return()=>{cancelAnimationFrame(frame);io.disconnect();stage.removeEventListener('pointerenter',enter);stage.removeEventListener('pointerleave',leave);stage.removeEventListener('focusin',focusin);stage.removeEventListener('focusout',focusout);narrow.removeEventListener('change',schedule);document.removeEventListener('visibilitychange',schedule);};
}





