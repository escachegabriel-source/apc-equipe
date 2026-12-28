// Tout est gardé dans le téléphone d'abord, puis envoyé dès qu'il y a du réseau.
const APC=(()=>{const L=(k,d)=>{try{return JSON.parse(localStorage.getItem('apc-'+k))??d}catch{return d}},E=(k,v)=>{try{localStorage.setItem('apc-'+k,JSON.stringify(v));return true}catch{return false}};
let file=L('file',[]),srv=L('etat',null),en=false,souci='',dern=L('dern','');
const vue=()=>{const e=JSON.parse(JSON.stringify(srv||R_vide()));e.vus=e.vus||[];file.forEach(o=>{if(o.t!=='heures')try{R_app(e,o,L('qui',''))}catch{}});return e};
const dit=()=>dispatchEvent(new Event('apc'));
const jour=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
async function appel(code,ops){const c=new AbortController(),z=setTimeout(()=>c.abort(),25000);try{const r=await fetch(APC_URL,{method:'POST',body:JSON.stringify({code,ops}),signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(z)}}
async function sync(){if(en||!L('code',''))return;en=true;try{let tour=0;do{const lot=file.slice(0,40),r=await appel(L('code',''),lot);
  if(!r.ok){souci=r.err==='code'?"Ton code n'est plus bon. Rien n'est perdu : demande le nouveau à Gabriel.":"Le serveur ne répond pas bien. On réessaie tout seul.";break}
  souci='';const vu=new Set(r.recu);file=file.filter(o=>!vu.has(o.id));E('file',file);srv=r.etat;E('etat',srv);E('qui',r.qui);dern=new Date().toISOString();E('dern',dern);if(!lot.every(o=>vu.has(o.id)))break}while(file.length&&++tour<10)}
 catch{souci=''}finally{en=false;dit()}}
const push=o=>{o={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),ts:new Date().toISOString(),jour:jour(),...o};file.push(o);if(!E('file',file)){file.pop();alert("Le téléphone n'a plus de place. Rien n'a été enregistré.");return null}dit();sync();return o.id};
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>document.hidden||sync());setInterval(()=>document.hidden||sync(),60000);
addEventListener('storage',e=>{if(e.key==='apc-file')file=L('file',[]);if(e.key==='apc-etat')srv=L('etat',null);dit()});
navigator.storage?.persist?.().catch(()=>{});navigator.serviceWorker?.register('sw.js').catch(()=>{});
return{L,E,vue,push,sync,appel,jour,get attente(){return file.length},heures:k=>file.some(o=>o.t==='heures'&&o.pour===k),
 ligne:()=>souci||(file.length?`${file.length} en attente de réseau. Ça partira tout seul.`:dern?'Tout est envoyé.':'Pas encore connecté.'),sur:()=>!souci&&!file.length,
 garde:q=>{if(L('qui','')!==q)location.replace('index.html')}}})();
