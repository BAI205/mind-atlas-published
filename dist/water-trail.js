// Incompressible flow refracts a continuous gradient; no ring sprites.
export function waterTrail(host){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');if(reduced.matches)return ()=>{};
 const canvas=document.createElement('canvas');canvas.className='water-trail';canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx){canvas.remove();return ()=>{};}
 const controller=new AbortController(),signal=controller.signal;
 let w,h,size,u,v,nu,nv,dye,ndye,pressure,nextPressure,div,image;
 let frame=0,lastTime=0,until=0,previous=null,visible=true,disposed=false;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const sample=(a,x,y)=>{x=clamp(x,.5,w-1.501);y=clamp(y,.5,h-1.501);const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,i=ix+iy*w;return (a[i]*(1-fx)+a[i+1]*fx)*(1-fy)+(a[i+w]*(1-fx)+a[i+w+1]*fx)*fy;};
 const background=(x,y)=>{const violet=Math.exp(-((x-.83)**2*4+(y-.25)**2*3)),blue=Math.exp(-((x-.18)**2*6+(y-.83)**2*5)),haze=Math.exp(-((x-.55)**2*3+(y-.93)**2*8));return [4+violet*21+blue*4+haze*8,2+violet*14+blue*16+haze*9,25+violet*42+blue*48+haze*25];};
 const paint=()=>{
  const pixels=image.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=x+y*w,energy=clamp(dye[i],0,1.5),nx=x/w,ny=y/h,color=background(nx+u[i]*.012,ny+v[i]*.012);
   const ridge=clamp((dye[Math.min(size-1,i+1)]-dye[Math.max(0,i-1)])*.7,-.22,.22),tint=.5+.5*Math.sin(nx*4+ny*3+energy*2),sheen=energy*.6+Math.max(0,ridge)*.9,j=i*4;
   pixels[j]=clamp(color[0]+sheen*(35+35*tint),0,255);pixels[j+1]=clamp(color[1]+sheen*(58+42*(1-tint)),0,255);pixels[j+2]=clamp(color[2]+sheen*135,0,255);pixels[j+3]=255;
  }ctx.putImageData(image,0,0);
 };
 const resize=()=>{const r=host.getBoundingClientRect();w=r.width<600?88:144;h=Math.min(190,Math.max(48,Math.round(w*r.height/r.width)));size=w*h;canvas.width=w;canvas.height=h;[u,v,nu,nv,dye,ndye,pressure,nextPressure,div]=Array.from({length:9},()=>new Float32Array(size));image=ctx.createImageData(w,h);previous=null;paint();};
 const step=dt=>{
  const decay=Math.exp(-dt*.75),inkDecay=Math.exp(-dt*.57),travel=dt*24;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=x+y*w,px=x-u[i]*travel,py=y-v[i]*travel;nu[i]=sample(u,px,py)*decay;nv[i]=sample(v,px,py)*decay;ndye[i]=sample(dye,px,py)*inkDecay;}
  [u,nu]=[nu,u];[v,nv]=[nv,v];[dye,ndye]=[ndye,dye];pressure.fill(0);nextPressure.fill(0);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=x+y*w;div[i]=-.5*(u[i+1]-u[i-1]+v[i+w]-v[i-w]);}
  for(let k=0;k<12;k++){for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=x+y*w;nextPressure[i]=(div[i]+pressure[i-1]+pressure[i+1]+pressure[i-w]+pressure[i+w])*.25;}[pressure,nextPressure]=[nextPressure,pressure];}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=x+y*w;u[i]-=.5*(pressure[i+1]-pressure[i-1]);v[i]-=.5*(pressure[i+w]-pressure[i-w]);}
 };
 const tick=now=>{frame=0;if(disposed||reduced.matches||!visible||document.hidden)return;if(now-lastTime<30){frame=requestAnimationFrame(tick);return;}const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;step(dt);paint();if(now<until)frame=requestAnimationFrame(tick);else{u.fill(0);v.fill(0);dye.fill(0);paint();}};
 const wake=()=>{until=performance.now()+9500;if(!frame&&visible&&!document.hidden){lastTime=performance.now();frame=requestAnimationFrame(tick);}};
 const inject=(x,y,dx,dy)=>{const radius=4.2,speed=Math.min(Math.hypot(dx,dy),5);for(let iy=Math.max(1,Math.floor(y-radius*2));iy<Math.min(h-1,y+radius*2);iy++)for(let ix=Math.max(1,Math.floor(x-radius*2));ix<Math.min(w-1,x+radius*2);ix++){const i=ix+iy*w,rx=ix-x,ry=iy-y,fall=Math.exp(-(rx*rx+ry*ry)/(radius*radius));u[i]=clamp(u[i]+dx*fall*1.9,-12,12);v[i]=clamp(v[i]+dy*fall*1.9,-12,12);dye[i]=Math.min(1.5,dye[i]+fall*(.10+speed*.12));}};
 host.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||reduced.matches||!visible||document.hidden)return;
  const r=host.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*w,y=(e.clientY-r.top)/r.height*h,now=performance.now();if(previous&&now-previous.time<12)return;
  if(previous){const dx=clamp(x-previous.x,-5,5),dy=clamp(y-previous.y,-5,5),distance=Math.hypot(x-previous.x,y-previous.y),segments=Math.min(16,Math.max(1,Math.ceil(distance/2)));for(let k=1;k<=segments;k++)inject(previous.x+(x-previous.x)*k/segments,previous.y+(y-previous.y)*k/segments,dx/Math.sqrt(segments),dy/Math.sqrt(segments));wake();}previous={x,y,time:now};
 },{signal});
 host.addEventListener('pointerleave',()=>previous=null,{signal});const stop=()=>{cancelAnimationFrame(frame);frame=0;previous=null;};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(performance.now()<until)wake();},{signal});
 const observer=new ResizeObserver(resize);resize();observer.observe(host);const visibility=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)stop();else if(performance.now()<until)wake();});visibility.observe(host);
 reduced.addEventListener('change',()=>{if(reduced.matches){stop();canvas.style.display='none';}},{signal});
 return ()=>{disposed=true;stop();controller.abort();observer.disconnect();visibility.disconnect();canvas.remove();};
}
