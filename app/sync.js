// Tout est gardé dans le téléphone d'abord, puis envoyé dès qu'il y a du réseau.
const APC=(()=>{const L=(k,d)=>{try{return JSON.parse(localStorage.getItem('apc-'+k))??d}catch{return d}},E=(k,v)=>{try{localStorage.setItem('apc-'+k,JSON.stringify(v));return true}catch{return false}};
let file=L('file',[]),srv=L('etat',null),en=false,souci='',dern=L('dern','');
const vue=()=>{const e=JSON.parse(JSON.stringify(srv||R_vide()));e.vus=e.vus||[];file.forEach(o=>{if(o.t!=='heures')try{R_app(e,o,L('qui',''))}catch{}});return e};
const dit=()=>dispatchEvent(new Event('apc'));
// Heure réelle : celle d'internet, pas celle réglée à la main sur le téléphone.
let dec=L('dec',0),vuh=0;
const now=()=>new Date(Date.now()+dec),Z={timeZone:'Europe/Paris'},jour=()=>now().toLocaleDateString('sv-SE',Z),hm=()=>now().toLocaleTimeString('fr-FR',{...Z,hour:'2-digit',minute:'2-digit'}),hs=()=>now().toLocaleTimeString('fr-FR',Z);
async function horloge(){try{const a=Date.now(),p=performance.now(),r=await fetch('regles.js',{method:'HEAD',cache:'no-store'}),w=performance.now()-p,t=Date.parse(r.headers.get('date'));if(!t||w>4000)return;const n=t+500-(a+w/2),d=Math.abs(n)<3000?0:n,e=Math.round(Math.abs(d-dec)/60000);dec=d;E('dec',d);vuh=performance.now();if(e>=2)E('saut',{j:jour(),e});dit()}catch{}}
// Le ticket de repas tient-il debout ? Renvoie [ok, phrase pour lui, résumé pour Gabriel].
const mi=h=>+h.slice(0,2)*60+ +h.slice(3,5),hf=h=>+h.slice(0,2)+'h'+h.slice(3,5),eu=n=>n.toFixed(2).replace('.',',')+' €';
const repas=(k,P)=>{const o=P[k]||{},R=[];if(!o.e&&!o.eh)return null;const x=String(o.e||'').replace(/\s|€/g,'').replace(',','.'),n=/^\d+(\.\d{1,2})?$/.test(x)?+x:0,no=(a,b)=>R.push([a,b]);
 if(!o.e)no('Écris le montant du ticket.','montant manquant');else if(!n)no("Ce montant n'est pas lisible.",'montant illisible');else if(n<3)no('Moins de 3 € pour un repas ? Vérifie la virgule.','montant très bas');else if(n>40)no(eu(n)+' pour un repas ? Vérifie la virgule. Si tu as payé pour plusieurs, dis-le à Gabriel.','montant très haut');
 if(!o.eh)no("Écris l'heure imprimée sur le ticket.",'heure du ticket manquante');else{const t=mi(o.eh);
  if(k===jour()&&t>mi(hm())+5)no("Cette heure n'est pas encore passée.",'heure du ticket dans le futur');
  else if(!o.p)no("Tu n'as pas pointé ta pause de midi.",'pause pas pointée');
  else if(t<mi(o.p)-15)no(`Ticket à ${hf(o.eh)}, mais ta pause commence à ${hf(o.p)}.`,'ticket avant la pause');
  else if(o.r&&t>mi(o.r)+10)no(`Ticket à ${hf(o.eh)}, mais tu as repris à ${hf(o.r)}.`,'ticket après la reprise');
  if(n){const d=Object.keys(P).find(q=>q!==k&&P[q].e===o.e&&P[q].eh===o.eh);if(d)no('Même montant et même heure que le '+d.slice(8)+'/'+d.slice(5,7)+' : est-ce le bon ticket ?','même ticket que le '+d.slice(8)+'/'+d.slice(5,7))}}
 const q=o.eh?', ticket '+hf(o.eh):'';return R.length?[false,R.map(y=>y[0]).join(' '),'Repas à vérifier : '+R.map(y=>y[1]).join(', ')+q]:[true,'Tout est cohérent. '+(n>12?`Remboursé 12 €, les ${eu(n-12)} en plus sont pour toi.`:`Remboursé ${eu(n)}.`),'Repas OK'+q]};
const repasH=(k,P)=>{const v=repas(k,P);return!v?'':v[0]?`<p class="but">${v[1]}</p>`:`<div class="stop"><b>Vérifie ton ticket</b><p>${v[1]}</p></div>`};
const rem=(k,P)=>{const v=P[k]?.nt?[1,1,'Pas de ticket repas']:repas(k,P),s=L('saut',null);return[s&&s.j===k?`Horloge du téléphone décalée de ${s.e} min`:'',v&&v[2]].filter(Boolean).join(' ; ')};
// Le repas : pas de ticket, ou montant + heure + photo. Sans ça, la journée ne se ferme pas.
const lisible=o=>/^\d+([.,]\d{1,2})?$/.test(String(o.e||'').replace(/\s|€/g,''))&&+String(o.e).replace(/\s|€/g,'').replace(',','.')>0;
const manque=(k,P)=>{const o=P[k]||{};return o.nt?[]:[!lisible(o)&&'le montant du ticket',!o.eh&&"l'heure du ticket",!o.tk&&'la photo du ticket'].filter(Boolean)};
const phrase=(k,P)=>{const m=manque(k,P);return m.length?'Pour envoyer, il manque '+(m.length>1?m.slice(0,-1).join(', ')+' et ':'')+m.at(-1)+'. Rien acheté ? Coche « Pas de ticket ».':''};
const bloc=(k,P)=>{const o=P[k]||{},x=s=>String(s||'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');return`<button type="button" class="c" data-nt="${k}" aria-pressed="${!!o.nt}"><i></i><span><b>Pas de ticket ce jour-là</b><span>Rien acheté, donc rien à rembourser</span></span></button>`+(o.nt?'':`<div class="pt"><div><b>Montant du ticket</b><span>En euros. Remboursé jusqu'à 12 €</span></div><input type="text" inputmode="decimal" maxlength="6" aria-label="Montant du repas en euros" data-k="${k}" data-m="e" value="${x(o.e)}" placeholder="0,00"></div><div class="pt"><div><b>Heure du ticket</b><span>Celle imprimée dessus</span></div><input type="time" aria-label="Heure imprimée sur le ticket" data-k="${k}" data-m="eh" value="${x(o.eh)}"></div><div class="tkl">${o.tk?.length>9?`<img src="${o.tk}" alt="Ticket ajouté">`:''}<label class="sms ${o.tk?'deux':''}">${o.tk?'Changer la photo':'Ajouter la photo du ticket'}<input type="file" accept="image/*" data-tk="${k}"></label></div><div data-rep="${k}" aria-live="polite">${repasH(k,P)}</div>`)};
const maj=(k,P)=>{const q=a=>document.querySelector(`[data-${a}="${k}"]`),r=q('rep'),b=q('heures'),m=q('mq');if(r)r.innerHTML=repasH(k,P);if(b)b.disabled=!!manque(k,P).length;if(m)m.textContent=phrase(k,P)};
// Réduit la photo dans le téléphone : lisible, et assez légère pour partir avec peu de réseau.
const photo=(f,k)=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),i=new Image;i.onerror=()=>{URL.revokeObjectURL(u);ko(0)};i.onload=async()=>{try{const g=(n,q)=>{const z=Math.min(1,n/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*z));c.height=Math.max(1,Math.round(i.naturalHeight*z));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};let d=g(1500,.6);if(d.length>700000)d=g(1300,.45);await ph('put','tk-'+k,d.split(',')[1]);ok(g(150,.5))}catch(e){ko(e)}finally{URL.revokeObjectURL(u)}};i.src=u});
const envoiTicket=(k,P)=>{const o=P[k];if(o.nt)return;const v=repas(k,P);push({t:'ticket',date:k,montant:+String(o.e).replace(/\s|€/g,'').replace(',','.'),heure:o.eh.replace(':','h'),ctl:v?v[2]:'',ph:'tk-'+k})};
setInterval(()=>{const h=document.getElementById('hor');if(h)h.textContent=hs()},1000);
// Les photos de tickets vont dans une base à part du téléphone, plus grande.
const base=()=>new Promise((ok,ko)=>{const r=indexedDB.open('apc',1);r.onupgradeneeded=()=>r.result.createObjectStore('ph');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const ph=async(m,k,v)=>{const d=await base();return new Promise((ok,ko)=>{const t=d.transaction('ph',m==='get'?'readonly':'readwrite'),o=t.objectStore('ph'),q=m==='get'?o.get(k):m==='put'?o.put(v,k):o.delete(k);t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();ko(t.error)}})};
async function appel(code,ops,plus){const c=new AbortController(),z=setTimeout(()=>c.abort(),60000);try{const r=await fetch(APC_URL,{method:'POST',body:JSON.stringify({code,ops,...plus}),signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(z)}}
async function sync(){if(en||!L('code',''))return;en=true;try{let tour=0;do{const i=file.slice(0,40).findIndex(o=>o.ph),lot=file.slice(0,i<0?40:i+1),env=await Promise.all(lot.map(async o=>o.ph?{...o,img:await ph('get',o.ph)}:o)),r=await appel(L('code',''),env);
  if(!r.ok){souci=r.err==='code'?"Ton code n'est plus bon. Rien n'est perdu : demande le nouveau à Gabriel.":"Le serveur ne répond pas bien. On réessaie tout seul.";break}
  souci='';const vu=new Set(r.recu);file=file.filter(o=>!vu.has(o.id));E('file',file);srv=r.etat;E('etat',srv);const non=new Map(r.refus||[]);for(const o of lot)if(o.t==='ticket'&&vu.has(o.id)){if(non.has(o.id))dispatchEvent(new CustomEvent('apc-tk',{detail:o.date}));else if(o.ph&&!file.some(x=>x.ph===o.ph))await ph('del',o.ph).catch(()=>{})}E('qui',r.qui);dern=new Date().toISOString();E('dern',dern);if(!lot.every(o=>vu.has(o.id)))break}while(file.length&&++tour<30)}
 catch{souci=''}finally{en=false;dit()}}
const push=o=>{o={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),ts:now().toISOString(),jour:jour(),...o};file.push(o);if(!E('file',file)){file.pop();alert("Le téléphone n'a plus de place. Rien n'a été enregistré.");return null}dit();sync();return o.id};
addEventListener('online',()=>{sync();horloge()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();horloge()}});horloge();setInterval(()=>document.hidden||sync(),60000);
addEventListener('storage',e=>{if(e.key==='apc-file')file=L('file',[]);if(e.key==='apc-etat')srv=L('etat',null);dit()});
navigator.storage?.persist?.().catch(()=>{});navigator.serviceWorker?.register('sw.js').catch(()=>{});
return{L,E,vue,push,sync,appel,jour,hm,hs,horloge,repasH,rem,bloc,manque,phrase,maj,photo,envoiTicket,get heureSure(){return vuh>0},get attente(){return file.length},heures:k=>file.some(o=>(o.t==='heures'&&o.pour===k)||(o.t==='ticket'&&o.date===k)),
 ligne:()=>souci||(file.length?`${file.length} en attente de réseau. Ça partira tout seul.`:dern?'Tout est envoyé.':'Pas encore connecté.'),sur:()=>!souci&&!file.length,
 garde:q=>{if(L('qui','')!==q)location.replace('index.html')}}})();
