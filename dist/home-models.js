import {works} from './works.js?v=images-20261214';
import {imageTag} from './image-assets.js?v=images-20261214';
export const homeImageKeys=['brand-poster','dream-cover','ui-garden','ui-lighthouse','family-scene','family-cover','sound-a','time-cover'];
const img=(key,cls='')=>imageTag(key,'',{className:cls,thumbnail:true,loading:'eager'});
const models={
 '01':()=>`<div class="brand-sculpture"><span class="brand-leaf brand-leaf-red">${img('brand-poster')}</span><span class="brand-leaf brand-leaf-blue">${img('brand-poster')}</span><span class="brand-spine"></span><span class="object-plinth"></span></div>`,
 '02':()=>`<div class="dream-sculpture"><span class="dream-orbit dream-orbit-back"></span><span class="dream-portal">${img('dream-cover')}</span><span class="dream-orbit dream-orbit-front"></span><span class="portal-foot"></span></div>`,
 '03':()=>`<div class="device-sculpture"><span class="model-phone phone-back">${img('ui-garden')}<span class="phone-camera"></span></span><span class="model-phone phone-front">${img('ui-lighthouse')}<span class="phone-camera"></span><span class="phone-home"></span></span><span class="device-shadow"></span></div>`,
 '04':()=>`<div class="memory-sculpture"><span class="memory-photo memory-photo-back">${img('family-scene')}<span></span></span><span class="memory-photo memory-photo-front">${img('family-cover')}<span></span></span><span class="memory-binding"></span></div>`,
 '05':()=>`<div class="signal-sculpture"><span class="signal-wire wire-back"></span><span class="signal-window">${img('sound-a')}</span><span class="signal-wire wire-front"></span><span class="signal-wire wire-vertical"></span><span class="signal-node"></span></div>`,
 '06':()=>`<div class="cinema-sculpture"><span class="cinema-reel"><span></span><span></span><span></span></span><span class="cinema-strip"><span class="film-perforation perforation-top"></span><span class="cinema-aperture">${img('time-cover')}</span><span class="film-perforation perforation-bottom"></span></span><span class="cinema-support"></span></div>`
};
export function showcaseCover(a){const w=works.find(w=>w.n===a.n);return `<div class="orbit-cover work-object model-stage model-${w.n}" aria-hidden="true">${models[w.n]?.()||img(w.cover)}</div>`;}
const sizes={'01':{w:260,h:300},'02':{w:285,h:280},'03':{w:210,h:335},'04':{w:270,h:285},'05':{w:250,h:285},'06':{w:305,h:250}};
export const displayDimensions=works.map(w=>sizes[w.n]||{w:260,h:300});
export function showcaseLayout(angle){return displayDimensions.map((d,i)=>{const a=angle+i*Math.PI*2/displayDimensions.length-Math.PI/2,depth=(Math.sin(a)+1)/2;return {x:Math.cos(a)*330,y:Math.sin(a)*200,scale:.77+depth*.21,depth,...d};});}
export function depthAppearance(depth){const far=Math.pow(1-Math.max(0,Math.min(1,depth)),1.4);return {blur:far*2.2,opacity:1-far*.42,brightness:1-far*.22};}
