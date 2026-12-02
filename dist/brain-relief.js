// Depth relief from the approved artwork. This is a constrained 2.5D surface,
// not an anatomical model with a reconstructed back side.
export function buildRelief(pixels,width,height,columns=160,rows=90){
 const aspect=width/height,vertices=new Float32Array((columns+1)*(rows+1)*8),indices=new Uint16Array(columns*rows*6);
 const depth=(x,y)=>{
  const px=Math.max(0,Math.min(width-1,Math.round(x*(width-1)))),py=Math.max(0,Math.min(height-1,Math.round(y*(height-1)))),i=(px+py*width)*4;
  const light=Math.max(pixels[i],pixels[i+1],pixels[i+2])/255;
  const dome=Math.sqrt(Math.max(0,1-((x-.50)/.34)**2-((y-.45)/.42)**2));
  const temporal=Math.exp(-(((x-.48)/.20)**2+((y-.64)/.15)**2));
  const cerebellum=Math.exp(-(((x-.65)/.13)**2+((y-.73)/.13)**2));
  const edge=Math.max(0,Math.min(1,(light-.075)/.16));
  return edge*(dome*.40+temporal*.11+cerebellum*.15+Math.pow(light,.7)*.055);
 };
 let at=0;const e=.003;
 for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){
  const ux=x/columns,uy=y/rows,z=depth(ux,uy),nx=-(depth(ux+e,uy)-depth(ux-e,uy))/(4*e*aspect),ny=(depth(ux,uy+e)-depth(ux,uy-e))/(4*e),length=Math.hypot(nx,ny,1);
  vertices.set([(ux-.5)*2*aspect,(.5-uy)*2,z,ux,uy,nx/length,ny/length,1/length],at);at+=8;
 }
 at=0;for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const a=x+y*(columns+1),b=a+columns+1;indices.set([a,b,a+1,a+1,b,b+1],at);at+=6;}
 return {vertices,indices};
}
export function createBrainRelief(host,art,source){
 const canvas=document.createElement('canvas');canvas.className='brain-relief';canvas.setAttribute('aria-hidden','true');art.insertBefore(canvas,art.firstChild);
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
 const empty={select(){},dispose(){canvas.remove();}};if(!gl)return empty;
 let disposed=false,ready=false,frame=0,visible=true,targetX=0,targetY=0,yaw=0,pitch=0,focus=[.32,.39],targetFocus=[.32,.39],last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),abort=new AbortController(),signal=abort.signal,resources=[];
 const vertex=`attribute vec3 position;attribute vec2 uv;attribute vec3 normal;uniform vec2 turn;uniform vec2 fit;uniform float aspect;varying vec2 vUv;varying vec3 vNormal;varying vec2 vScreen;
 void main(){float cy=cos(turn.x),sy=sin(turn.x),cx=cos(turn.y),sx=sin(turn.y);mat3 ry=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);mat3 rx=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);vec3 p=rx*ry*vec3(position.xy,position.z-.16);float perspective=3.8/(3.8-p.z);vec2 screen=vec2(p.x/aspect,p.y)*fit*perspective;gl_Position=vec4(screen,-p.z*.15,1.);vUv=uv;vNormal=normalize(rx*ry*normal);vScreen=screen*.5+.5;}`;
 const fragment=`precision mediump float;uniform sampler2D artwork;uniform vec2 focus;uniform vec2 lightTurn;varying vec2 vUv;varying vec3 vNormal;varying vec2 vScreen;
 void main(){vec3 tex=texture2D(artwork,vUv).rgb;float intensity=max(tex.r,max(tex.g,tex.b));float alpha=smoothstep(.065,.17,intensity);if(alpha<.01)discard;vec3 n=normalize(vNormal);vec3 light=normalize(vec3(-.65+lightTurn.x,.7+lightTurn.y,1.3));float diffuse=max(dot(n,light),0.);float rim=pow(1.-max(n.z,0.),2.);float spot=exp(-dot((vec2(vScreen.x,1.-vScreen.y)-focus)/vec2(.22,.29),(vec2(vScreen.x,1.-vScreen.y)-focus)/vec2(.22,.29))*2.);
 vec3 color=tex*(.62+.34*diffuse)*(.72+.36*spot);color+=vec3(.12,.24,.38)*rim*.22;float spec=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),45.);color+=vec3(.45,.55,.8)*spec*.065;gl_FragColor=vec4(color,alpha);}`;
 const shader=(type,code)=>{const s=gl.createShader(type);resources.push(['shader',s]);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 let program,texture,mesh,uniform;
 const resize=()=>{const r=art.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));if(ready)draw();};
 function draw(){
  if(!ready||disposed||gl.isContextLost())return;
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
  const ratio=source.naturalWidth/source.naturalHeight,view=canvas.width/canvas.height;
  gl.uniform2f(uniform.fit,Math.min(1,ratio/view)*.95,Math.min(1,view/ratio)*.95);gl.uniform1f(uniform.aspect,ratio);
  gl.uniform2f(uniform.turn,yaw,pitch);gl.uniform2f(uniform.focus,...focus);gl.uniform2f(uniform.lightTurn,yaw*1.7,pitch*1.7);
  gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
 }
 const tick=now=>{frame=0;if(disposed||!visible||document.hidden||!ready)return;const dt=Math.min((now-last)/1000,.05);last=now;const ease=1-Math.exp(-dt*7);
  yaw+=(targetX-yaw)*ease;pitch+=(targetY-pitch)*ease;focus[0]+=(targetFocus[0]-focus[0])*ease;focus[1]+=(targetFocus[1]-focus[1])*ease;draw();
  if(Math.abs(targetX-yaw)+Math.abs(targetY-pitch)+Math.abs(targetFocus[0]-focus[0])+Math.abs(targetFocus[1]-focus[1])>.0003)frame=requestAnimationFrame(tick);
 };
 const wake=()=>{if(!ready||disposed)return;if(reduced.matches){yaw=pitch=0;focus=[...targetFocus];draw();return;}if(!frame&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}};
 const load=()=>{
  if(disposed||ready)return;
  try{
   const map=document.createElement('canvas');map.width=source.naturalWidth;map.height=source.naturalHeight;const c=map.getContext('2d');c.drawImage(source,0,0);mesh=buildRelief(c.getImageData(0,0,map.width,map.height).data,map.width,map.height);
   program=gl.createProgram();resources.push(['program',program]);gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
   const vb=gl.createBuffer(),ib=gl.createBuffer();resources.push(['buffer',vb],['buffer',ib]);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
   for(const [name,count,offset] of [['position',3,0],['uv',2,12],['normal',3,20]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,count,gl.FLOAT,false,32,offset);}
   uniform=Object.fromEntries(['fit','aspect','turn','focus','lightTurn'].map(k=>[k,gl.getUniformLocation(program,k)]));texture=gl.createTexture();resources.push(['texture',texture]);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,'artwork'),0);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);ready=true;resize();art.classList.add('relief-ready');
  }catch(error){console.warn('Brain depth fallback:',error.message);canvas.style.display='none';}
 };
 host.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reduced.matches)return;const r=host.getBoundingClientRect();targetX=((e.clientX-r.left)/r.width-.5)*.26;targetY=((e.clientY-r.top)/r.height-.5)*.16;wake();},{signal});
 host.addEventListener('pointerleave',()=>{targetX=targetY=0;wake();},{signal});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();art.classList.remove('relief-ready');ready=false;cancelAnimationFrame(frame);frame=0;},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();},{signal});
 const observer=new ResizeObserver(resize);observer.observe(art);const visibility=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible){cancelAnimationFrame(frame);frame=0;}else wake();});visibility.observe(host);
 reduced.addEventListener('change',()=>{targetX=targetY=0;wake();},{signal});
 if(source.complete&&source.naturalWidth)load();else source.addEventListener('load',load,{once:true,signal});
 return {select(a){targetFocus=[a.x/100,a.y/100];wake();},dispose(){disposed=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();art.classList.remove('relief-ready');for(const [type,item] of resources){gl[{shader:'deleteShader',program:'deleteProgram',texture:'deleteTexture',buffer:'deleteBuffer'}[type]](item);}canvas.remove();}};
}
