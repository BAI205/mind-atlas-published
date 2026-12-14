import {works,assets} from './works.js?v=images-20261214';
const border="<svg class=\"slice-outline\" viewBox=\"0 0 250 320\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><rect class=\"slice-rim\" x=\"1\" y=\"1\" width=\"248\" height=\"318\" rx=\"16\"/><path class=\"slice-inlay\" d=\"M16 235H234M19 242H42M208 242H231M18 291Q77 276 121 291T232 290\"/><path class=\"slice-glint\" d=\"M2 70V17Q2 2 17 2H91M159 318H233Q248 318 248 303V251\"/><rect class=\"slice-pulse\" x=\"2\" y=\"2\" width=\"246\" height=\"316\" rx=\"15\"/></svg>";
export function showcaseCover(a){const w=works.find(w=>w.n===a.n);let content='';if(w.kind==='brand')content='<span class="flat-poster poster-red"><img src="'+assets['brand-poster']+'" alt=""></span><span class="flat-poster poster-blue"><img src="'+assets['brand-poster']+'" alt=""></span>';
else if(w.kind==='ui')content=['ui-harbor','ui-lighthouse','ui-garden'].map(key=>'<img class="flat-screen" src="'+assets[key]+'" alt="">').join('');
else content='<img class="framed-image" src="'+assets[w.cover]+'" alt="" style="object-position:'+w.position+'">';
return '<div class="orbit-cover work-object art-frame '+w.kind+'-frame" aria-hidden="true"><div class="frame-mount">'+content+'</div>'+border+'</div>';}
export const displayDimensions=Array.from({length:5},()=>({w:250,h:320}));
export function showcaseLayout(angle){return displayDimensions.map((d,i)=>{const a=angle+i*Math.PI*2/5-Math.PI/2,depth=(Math.sin(a)+1)/2;return{x:Math.cos(a)*325,y:Math.sin(a)*215,scale:.8+depth*.18,depth,...d};});}
export function depthAppearance(depth){const far=Math.pow(1-Math.max(0,Math.min(1,depth)),1.4);return{blur:far*2.2,opacity:1-far*.42,brightness:1-far*.22};}

