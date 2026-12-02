const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function gravityScene(host,opening=false){
 const canvas=document.createElement('canvas');canvas.className='gravity-canvas';canvas.setAttribute('aria-hidden','true');host.append(canvas);const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return()=>{};}
 let w=1,h=1,frame=0,last=0,time=0,exiting=0,visible=true,disposed=false,active=null;
 const controller=new AbortController(),signal=controller.signal;let seed=317;const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const stars=Array.from({length:150},()=>({x:random()*2-1,y:random()*2-1,z:.25+random()*.75}));
 const paths=Array.from({length:9},(_,i)=>({a:i/9*Math.PI*2,r:.25+random()*.1,bend:(random()-.5)*.5,phase:random()}));
 function resize(){const r=host.getBoundingClientRect();w=r.width;h=r.height;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);if(reduced)draw(0);}
 function glow(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
 function draw(dt){ctx.clearRect(0,0,w,h);const size=Math.min(w,h),cx=w*.5,cy=h*(opening?.47:.55);if(host.classList.contains('nebula-exit'))exiting=Math.min(1,exiting+dt*.8);
 ctx.globalCompositeOperation=opening?'screen':'source-over';
 if(opening){glow(cx+Math.sin(time*.1)*size*.17,cy-size*.1,size*.64,'#264e7829');glow(cx-size*.3,cy+Math.cos(time*.08)*size*.16,size*.48,'#4b32742c');}
 if(opening){
 const progress=reduced?1:Math.min(1,time/2.8);const scale=1+exiting*5;
 for(let i=0;i<paths.length;i++){const p=paths[i],endAngle=p.a+Math.sin(time*.1+i)*.06;const ex=cx+Math.cos(endAngle)*size*p.r*scale,ey=cy+Math.sin(endAngle)*size*p.r*.7*scale;const sx=cx+Math.cos(p.a+.8)*size*.055*scale,sy=cy+Math.sin(p.a+.8)*size*.04*scale;const mx=(sx+ex)/2+Math.cos(p.a+Math.PI/2)*size*p.bend*scale,my=(sy+ey)/2+Math.sin(p.a+Math.PI/2)*size*p.bend*.6*scale;
 const at=u=>({x:(1-u)**2*sx+2*(1-u)*u*mx+u*u*ex,y:(1-u)**2*sy+2*(1-u)*u*my+u*u*ey});
 const local=Math.max(0,Math.min(1,(progress-i*.045)*1.5));ctx.beginPath();for(let j=0;j<=50;j++){const q=at(j/50*local);j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.strokeStyle=`rgba(133,179,241,${.06+exiting*.2})`;ctx.lineWidth=.8;ctx.stroke();
 if(local>0){const u=reduced?.7:(time*.23+p.phase)%1,q=at(u*local);glow(q.x,q.y,16,'#9bcaff4d');ctx.fillStyle='#cee6ff';ctx.beginPath();ctx.arc(q.x,q.y,1.5,0,7);ctx.fill();glow(ex,ey,18,`rgba(132,177,255,${local*.13})`);ctx.fillStyle=`rgba(185,216,255,${local*.6})`;ctx.beginPath();ctx.arc(ex,ey,1.8,0,7);ctx.fill();}
 }
 if(exiting>0){for(const s of stars){const x=cx+s.x*w*.7*(1+exiting*4),y=cy+s.y*h*.7*(1+exiting*4);ctx.strokeStyle=`rgba(174,209,255,${exiting*s.z*.5})`;ctx.lineWidth=s.z;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x-cx)*exiting*.15,y+(y-cy)*exiting*.15);ctx.stroke();}}
 }else{
 const stage=host.querySelector('.orbit-stage');if(stage){const hr=host.getBoundingClientRect(),sr=stage.getBoundingClientRect();const x=sr.left+sr.width/2-hr.left,y=sr.top+sr.height/2-hr.top;const rx=sr.width*.45,ry=sr.height*.34;
 for(let ring=0;ring<3;ring++){ctx.save();ctx.translate(x,y);ctx.rotate(-.18+ring*.14);ctx.strokeStyle=active?'#98bfff32':'#8cafe51a';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(0,0,rx+ring*18,ry+ring*15,0,0,Math.PI*2);ctx.stroke();for(let k=0;k<9;k++){const a=time*.08+k/9*Math.PI*2+ring;const px=Math.cos(a)*(rx+ring*18),py=Math.sin(a)*(ry+ring*15);ctx.fillStyle=`rgba(173,207,255,${.15+.2*(Math.sin(a)+1)/2})`;ctx.beginPath();ctx.arc(px,py,1.2,0,7);ctx.fill();}ctx.restore();}
 if(active&&active.isConnected){const ar=active.getBoundingClientRect(),ax=ar.left+ar.width/2-hr.left,ay=ar.top+ar.height/2-hr.top;const gradient=ctx.createLinearGradient(x,y,ax,ay);gradient.addColorStop(0,'#a4d1ff18');gradient.addColorStop(1,'#b4d6ff99');ctx.strokeStyle=gradient;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+ax)/2,(y+ay)/2-50,ax,ay);ctx.stroke();glow(ax,ay,150,'#7c9fff18');const u=(time*.45)%1;const px=(1-u)**2*x+2*(1-u)*u*(x+ax)/2+u*u*ax,py=(1-u)**2*y+2*(1-u)*u*((y+ay)/2-50)+u*u*ay;glow(px,py,12,'#badbff55');}
 }
 }
 ctx.globalCompositeOperation='source-over';}
 function tick(now){if(disposed)return;if(last&&now-last<32){frame=requestAnimationFrame(tick);return;}const dt=last?Math.min((now-last)/1000,.04):0;last=now;time+=dt;draw(dt);frame=requestAnimationFrame(tick);}
 function schedule(){cancelAnimationFrame(frame);last=0;if(!disposed&&visible&&!document.hidden&&!reduced)frame=requestAnimationFrame(tick);else if(!disposed&&reduced)draw(0);}
 if(!opening){const label=document.createElement('div');label.className='gravity-label';label.setAttribute('aria-live','polite');host.append(label);const activate=card=>{active=card;host.classList.toggle('gravity-focused',!!card);host.querySelectorAll('.orbit-card').forEach(c=>c.classList.toggle('gravity-selected',c===card));label.textContent=card?.querySelector('strong')?.textContent||'';if(reduced)draw(0);};host.querySelectorAll('.orbit-card').forEach(card=>{card.addEventListener('pointerenter',()=>activate(card),{signal});card.addEventListener('pointerleave',()=>activate(null),{signal});card.addEventListener('focus',()=>activate(card),{signal});card.addEventListener('blur',()=>activate(null),{signal});});}
 const ro=new ResizeObserver(resize);ro.observe(host);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();});io.observe(host);document.addEventListener('visibilitychange',schedule,{signal});resize();draw(0);schedule();return()=>{disposed=true;cancelAnimationFrame(frame);controller.abort();ro.disconnect();io.disconnect();canvas.remove();host.querySelector('.gravity-label')?.remove();};
}


