/* Geschichte: G={id,titel,cover,teile:[{t,s:[{b:[bilder],p:[absätze]}]}],extra:[…]} */
{
const E=G.extra,frisch=()=>({ph:'cover',p:0,i:0,max:0,got:{},ende:0,x:null});
let S,now=null,falsch=[],tip=['',''];
const id=(p,i,k)=>`${p}-${i}-${k}`;
const LUECKEN=(p,i)=>{let k=0;const l=[];G.teile[p].s[i].p.forEach(x=>x.replace(/\{([^|}]*)\|([^}]*)\}/g,(m,w,wer)=>l.push({id:id(p,i,k++),w,wer})));return l};
const merk=()=>Konto.schreib(G.id,S);
const geh=o=>{Object.assign(S,o);now=null;falsch=[];tip=['',''];zeig(1)};
function kopf(){const t=$('top');t.innerHTML=S.ph==='cover'?'<a class="btn" href="../">Home</a>':'';if(S.ph!=='cover')t.append(knopf('Back to start',()=>geh({ph:'cover',letzte:S.ph==='ende'?null:[S.ph,S.p,S.i]}),'btn'));
  const p=document.createElement('span');p.textContent=pkt(Konto.summe);t.append(p)}
function zeig(oben){kopf();({cover,lesen,ende,extra})[S.ph]();if(oben)scrollTo(0,0)}
const karte=(b,h)=>{fuelle(b,h);$('tray').hidden=true;return $('card').querySelector('.in')};
function cover(){const an=S.letzte||S.max>0||S.ende,b=karte([G.cover],`<h1>${G.titel}</h1>${an?`<div class="list">${G.teile.map((x,p)=>`<button data-p="${p}"${p>S.max?' disabled':''}>Part ${p+1}: ${x.t}</button>`).join('')}</div>`:''}`);
  b.querySelectorAll('[data-p]').forEach(k=>k.onclick=()=>teil(+k.dataset.p));
  b.append(knopf(S.letzte?'Continue':S.ende?'Read it again':an?'Continue':'Start',()=>{const l=S.letzte;if(l){S.letzte=null;geh({ph:l[0],p:l[1],i:l[2]})}else teil(S.ende?0:S.max)}));
  if(S.ende)b.append(knopf('Extra points',extraStart,'wide'))}
function teil(p){Object.keys(S.got).forEach(k=>{if(k.startsWith(p+'-'))delete S.got[k]});S.letzte=null;geh({ph:'lesen',p,i:0})}
function lesen(){const T=G.teile[S.p],s=T.s[S.i],L=LUECKEN(S.p,S.i),offen=L.filter(g=>!(g.id in S.got));if(!offen.some(g=>g.id===now)){now=offen[0]?.id||null;falsch=[]}
  let k=0;const h=s.p.map(x=>{const t=x.replace(/^@/,'').replace(/\{([^|}]*)\|([^}]*)\}/g,(m,w)=>{const n=id(S.p,S.i,k++),ok=n in S.got;return`<button class="g ${ok?'ok':n===now?'now':''}" data-g="${n}"${ok?' disabled':''}>${ok?w:'&nbsp;. . .&nbsp;'}</button>`});return`<p class="${x[0]==='@'?'letter':''}">${t}</p>`}).join('');
  karte(s.b,(S.i?'':`<h2>${T.t}</h2>`)+h).querySelectorAll('.g:not(.ok)').forEach(b=>b.onclick=()=>{if(now!==b.dataset.g){now=b.dataset.g;falsch=[];tip=['',''];zeig()}});
  $('tray').hidden=false;$('tip').textContent=ty(tip[0]);$('tip').className=tip[1];
  if(now){const g=L.find(x=>x.id===now),d=document.createElement('div');d.className='opts';paar(g.w).forEach(w=>{const b=document.createElement('button');b.textContent=ty(w);if(falsch.includes(w)){b.className='no';b.disabled=true}
      b.onclick=()=>{if(w===g.w){const n=falsch.length?1:2;S.got[g.id]=n;Konto.punkte(G.id+'-'+g.id,n);tip=[`${LOB[lobNr++%5]} +${n}`,'ok'];now=null;merk()}else{falsch.push(w);tip=[`${g.wer} → ${g.w}`,'no']}zeig()};d.append(b)});$('act').replaceChildren(d)}
  else $('act').replaceChildren(knopf('Next',()=>{if(S.i+1<T.s.length)geh({i:S.i+1});else if(S.p+1<G.teile.length){S.max=Math.max(S.max,S.p+1);geh({ph:'ende'})}else{S.ende=1;geh({ph:'ende'})}merk()}))}
function ende(){const l=S.p+1===G.teile.length,b=karte(l?[G.cover]:[],l?`<h2>The end</h2><p>${G.titel}</p>`:`<h2>Part ${S.p+1} done</h2>`);
  if(l){b.append(knopf('Extra points',extraStart));const a=document.createElement('a');a.className='btn wide';a.href='../';a.textContent='Home';b.append(a)}
  else b.append(knopf(ty(`Part ${S.p+2}: ${G.teile[S.p+1].t}`),()=>teil(S.p+1)))}
function extraStart(){S.letzte=null;S.x={ord:mix(E.map((_,i)=>i)),ans:{}};merk();geh({ph:'extra'})}
function extra(){const n=S.x.ord.filter((q,i)=>S.x.ans['0-'+i]===E[q][3]).length,voll=S.x.ord.every((_,i)=>S.x.ans['0-'+i]);
  const b=karte([],`<h2>Extra points</h2>${zeilen(S.x.ord,E,S.x.ans,0)}${voll?`<p class="big" style="margin-top:16px">${n} of ${E.length}</p>`:''}`);
  b.querySelectorAll('[data-k]').forEach(k=>k.onclick=()=>{const i=+k.dataset.k.split('-')[1],q=E[S.x.ord[i]],w=paar(q[3])[+k.dataset.j];S.x.ans['0-'+i]=w;if(w===q[3])Konto.punkte(`${G.id}-x-${S.x.ord[i]}`,1);merk();zeig()});
  if(voll){b.append(knopf('Again',extraStart));const a=document.createElement('a');a.className='btn wide';a.href='../';a.textContent='Home';b.append(a)}}
vorladen([G.cover,...G.teile.flatMap(t=>t.s.flatMap(x=>x.b))]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies(G.id)||{})};if(!G.teile[S.p]||(S.ph==='lesen'&&!G.teile[S.p].s[S.i])||(S.ph==='extra'&&!S.x)||!['cover','lesen','ende','extra'].includes(S.ph))S={...S,ph:'cover',p:0,i:0,letzte:null};
  document.querySelectorAll('noscript').forEach(n=>n.remove());zeig()});
}
