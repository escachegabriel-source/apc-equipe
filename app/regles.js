// Règles du jeu, identiques dans le téléphone et sur le serveur.
var R_MO=[['clim',20,10],['gaz',12,20],['fioul',10,30],['dep',8,40]],R_BO=['ram','poele','pac','thermo'],R_T=['eros','matys'];
function R_vide(){var t={};R_T.forEach(function(k){t[k]={f:{clim:0,gaz:0,fioul:0,dep:0},b:{},q:{}}});return{techs:t,props:{},primes:{},hist:{},vus:[]}}
function R_sav(q){var n=0;for(var i=0;i<4;i++)if(q[i+'-0']&&q[i+'-1']&&q[i+'-2'])n++;return n}
function R_nv(x){var i=0;while(i<4&&x.f[R_MO[i][0]]>=R_MO[i][1]&&(i<3||R_sav(x.q)===4))i++;return i}
function R_txt(s,n){return String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,' ').trim().slice(0,n)}
function R_date(s){return /^\d{4}-\d\d-\d\d$/.test(s)?s:''}
function R_mo(k){for(var i=0;i<4;i++)if(R_MO[i][0]===k)return R_MO[i];return null}
// Applique une action. Renvoie '' si c'est fait, sinon la raison du refus. Rejouer la même action ne change rien.
function R_app(e,op,qui){
 if(!op||typeof op.id!=='string'||!/^[\w-]{6,60}$/.test(op.id))return'action illisible';
 if(e.vus.indexOf(op.id)>=0)return'';
 var chef=qui==='patron',jour=R_date(op.jour),ts=R_txt(op.ts,30),r='';
 function ajoute(t,k,client,n){var x=e.techs[t],m=R_mo(k),av=R_nv(x),plein=m&&x.f[k]>=m[1];if(m)x.f[k]=Math.max(0,Math.min(m[1],x.f[k]+n));else x.b[k]=n>0?1:0;if(n>0&&!plein)e.hist[op.id+(client?'-'+k:'')]={tech:t,k:k,client:client||'',ts:ts};suite(t,av)}
 function suite(t,av){var x=e.techs[t],ap=R_nv(x),i,id;for(i=av;i<ap;i++){id=t+'-'+R_MO[i][0];if(!e.primes[id])e.primes[id]={tech:t,k:R_MO[i][0],montant:R_MO[i][2],date:jour,payee:false}}for(i=ap;i<4;i++){id=t+'-'+R_MO[i][0];if(e.primes[id]&&!e.primes[id].payee)delete e.primes[id]}}
 var okT=R_T.indexOf(op.tech)>=0,okK=R_mo(op.k)||R_BO.indexOf(op.k)>=0,p=op.pid&&Object.prototype.hasOwnProperty.call(e.props,op.pid)?e.props[op.pid]:null,av;
 if(op.t==='inter'){var t=chef?op.tech:qui;if(R_T.indexOf(t)<0||!okK||!jour)r='intervention incomplète';else e.props[op.id]={tech:t,k:op.k,client:R_txt(op.client,40),date:jour,etat:'attente'}}
 else if(op.t==='retire'){if(!p||p.etat!=='attente'||(!chef&&p.tech!==qui))r='déjà traitée';else delete e.props[op.pid]}
 else if(!chef)r='réservé à Gabriel';
 else if(op.t==='ok'){if(!p||p.etat!=='attente')r='déjà traitée';else{p.etat='ok';ajoute(p.tech,p.k,p.client,1)}}
 else if(op.t==='non'){if(!p||p.etat!=='attente')r='déjà traitée';else p.etat='non'}
 else if(op.t==='plus'){if(!okT||!okK)r='action illisible';else ajoute(op.tech,op.k,'',1)}
 else if(op.t==='annule'){var h=e.hist[op.pid];if(!h)r='déjà annulé';else{delete e.hist[op.pid];ajoute(h.tech,h.k,'',-1)}}
 else if(op.t==='q'){if(!okT||!/^[0-3]-[0-2]$/.test(op.q))r='action illisible';else{av=R_nv(e.techs[op.tech]);e.techs[op.tech].q[op.q]=op.v?1:0;suite(op.tech,av)}}
 else if(op.t==='b'){if(!okT||R_BO.indexOf(op.k)<0)r='action illisible';else e.techs[op.tech].b[op.k]=op.v?1:0}
 else if(op.t==='paye'){if(!e.primes[op.pid])r='prime introuvable';else e.primes[op.pid].payee=!!op.v}
 else r='action inconnue';
 e.vus.push(op.id);if(e.vus.length>1500)e.vus=e.vus.slice(-1200);
 return r}
