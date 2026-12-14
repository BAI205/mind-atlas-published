import {imageManifest} from './image-manifest.js?v=images-20261214';

const entries=Object.entries(imageManifest);
const display=m=>m.versions.filter(v=>Math.max(v.width,v.height)<=1280).at(-1)||m.versions[0];
export const assets=Object.fromEntries(entries.map(([key,m])=>[key,display(m).src]));
export const thumbnails=Object.fromEntries(entries.map(([key,m])=>[key,m.versions[0].src]));
export const fullAssets=Object.fromEntries(entries.map(([key,m])=>[key,m.original]));
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const sourceSet=m=>m.versions.map(v=>`${v.src} ${v.width}w`).join(', ');

export function imageTag(key,alt='',options={}){
 const m=imageManifest[key];if(!m)throw new Error('Unknown artwork: '+key);
 const v=options.thumbnail?m.versions[0]:display(m);
 const responsive=options.thumbnail?'':` srcset="${sourceSet(m)}" sizes="${escape(options.sizes||'(max-width: 700px) 100vw, 70vw')}"`;
 return `<img src="${v.src}"${responsive} width="${v.width}" height="${v.height}" alt="${escape(alt)}" class="${escape(options.className||'')}" loading="${options.loading||'lazy'}" decoding="async" draggable="false"${options.priority?' fetchpriority="high"':''}${options.attrs?' '+options.attrs:''}>`;
}

export function setImage(img,key){
 const m=imageManifest[key];if(!m)return;
 img.srcset=sourceSet(m);img.src=display(m).src;
}
