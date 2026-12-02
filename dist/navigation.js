let selected='think';
export function readRoute(hash){const raw=hash.replace(/^#/,'')||'/';const [path,query='']=raw.split('?');return {path,from:new URLSearchParams(query).get('from')};}
export function rememberAbility(id){if(!['think','research','organize','express','execute'].includes(id))return;selected=id;try{sessionStorage.setItem('mind-atlas-ability',id);}catch{}}
export function recallAbility(){try{const value=sessionStorage.getItem('mind-atlas-ability');if(['think','research','organize','express','execute'].includes(value))selected=value;}catch{}return selected;}
