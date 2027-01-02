/* Geschichte: G={id,titel,cover,teile:[{t,s:[{b:[bilder],p:[absätze]}]}],extra:[…]} */
{
const E=G.extra,U=G.ueb||[],frisch=()=>({ph:'cover',p:0,i:0,max:0,got:{},ende:0,x:null});
let getippt=0,S,now=null,falsch=[],tip=['',''];
const id=(p,i,k)=>`${p}-${i}-${k}`;
const LUECKEN=(p,i)=>{let k=0;const l=[];G.teile[p].s[i].p.forEach(x=>x.replace(/\{([^|}]*)\|([^}]*)\}/g,(m,w,wer)=>l.push({id:id(p,i,k++),w,wer})));return l};
const merk=()=>Konto.schreib(G.id,S);
const geh=o=>{Object.assign(S,o);now=null;falsch=[];tip=['',''];zeig(1)};
function kopf(){const t=$('top');t.innerHTML=S.ph==='cover'?'<a class="btn" href="../">Home</a>':'';if(S.ph!=='cover')t.append(knopf('Back to start',()=>geh({ph:'cover',letzte:S.ph==='ende'?null:S.ph==='ueb'||U.length&&S.ph==='extra'?S.letzte:[S.ph,S.p,S.i]}),'btn'));
  const p=document.createElement('span');p.textContent=pkt(Konto.summe);t.append(p)}
function zeig(oben){kopf();({cover,lesen,ende,extra,ueb,warm})[S.ph]();if(oben)scrollTo(0,0)}
const karte=(b,h)=>{fuelle(b,h);$('tray').hidden=true;return $('card').querySelector('.in')};
function cover(){const an=S.letzte||S.max>0||S.ende,b=karte([G.cover],`<h1>${G.titel}</h1>${an?`<div class="list">${G.teile.map((x,p)=>`<button data-p="${p}"${p>S.max?' disabled':''}>Part ${p+1}: ${x.t}</button>`).join('')}</div>`:''}`);
  b.querySelectorAll('[data-p]').forEach(k=>k.onclick=()=>teil(+k.dataset.p));
  b.append(knopf(S.letzte?'Continue':S.ende?'Read it again':an?'Continue':'Start',()=>{const l=S.letzte;if(l){S.letzte=null;geh({ph:l[0],p:l[1],i:l[2]})}else if(G.warm&&!S.warmOk)geh({ph:'warm'});else teil(S.ende?0:S.max)}));
  if(G.warm&&S.warmOk)b.append(knopf('Warm-up',()=>{S.w=null;geh({ph:'warm'})},'wide'));
  if(U.length)b.append(knopf('Exercises',()=>geh({ph:'ueb',letzte:S.letzte}),'wide'));else if(S.ende)b.append(knopf('Extra points',extraStart,'wide'))}
function teil(p){Object.keys(S.got).forEach(k=>{if(k.startsWith(p+'-'))delete S.got[k]});S.letzte=null;geh({ph:'lesen',p,i:0})}
function lesen(){const T=G.teile[S.p],s=T.s[S.i],L=LUECKEN(S.p,S.i),offen=L.filter(g=>!(g.id in S.got));if(!offen.some(g=>g.id===now)){now=offen[0]?.id||null;falsch=[]}
  let k=0;const h=s.p.map(x=>{const t=x.replace(/^@/,'').replace(/\{([^|}]*)\|([^}]*)\}/g,(m,w,h)=>{const wo=[w,h],n=id(S.p,S.i,k++),ok=n in S.got;return`<button class="g ${ok?'ok':n===now?'now':''}" data-g="${n}"${ok?' disabled':''}>${ok?w:wo[1][0]==='?'?`(${wo[1].slice(1)})`:'&nbsp;. . .&nbsp;'}</button>`});return`<p class="${x[0]==='@'?'letter':''}">${t}</p>`}).join('');
  karte(s.b,(S.i?'':`<h2>${T.t}</h2>`)+h).querySelectorAll('.g:not(.ok)').forEach(b=>b.onclick=()=>{if(now!==b.dataset.g){now=b.dataset.g;falsch=[];tip=['',''];zeig()}});
  $('tray').hidden=false;$('tip').textContent=ty(tip[0]);$('tip').className=tip[1];
  const gv=now&&L.find(x=>x.id===now);if(gv&&gv.wer[0]==='?'&&falsch.length<2)tippen(gv);
  else if(now){const g=L.find(x=>x.id===now),d=document.createElement('div');d.className='opts';(g.wer==='+'?G.teile[S.p].s[S.i].w.map(x=>/^[A-Z]/.test(g.w)?x[0].toUpperCase()+x.slice(1):x):wahl(g.w,g.wer)).forEach(w=>{const b=document.createElement('button');b.textContent=ty(w);if(falsch.includes(w)){b.className='no';b.disabled=true}
      b.onclick=()=>{if(w===g.w){const n=falsch.length?1:2;S.got[g.id]=n;Konto.punkte(G.id+'-'+g.id,n);tip=[`${LOB[lobNr++%5]} +${n}`,'ok'];now=null;merk()}else{falsch.push(w);tip=[g.wer[0]==='?'?erklV(g.w,g.wer.slice(1)):g.wer==='+'?erklB(g.w,w):(g.wer[0]==='×'?'':`${g.wer} → ${g.w}`+(G.erkl?'. ':''))+(G.erkl?erkl(g.w,g.wer):''),'no']}zeig()};d.append(b)});$('act').replaceChildren(d)}
  else $('act').replaceChildren(knopf('Next',()=>{if(S.i+1<T.s.length)geh({i:S.i+1});else if(S.p+1<G.teile.length){S.max=Math.max(S.max,S.p+1);geh({ph:'ende'})}else{S.ende=1;geh({ph:'ende'})}merk()}))}
/* Verb eintippen; nach zwei Fehlern kommen drei Formen zur Auswahl */
function tippen(g){const v=g.wer.slice(1),f=document.createElement('form');f.className='vtipp';f.innerHTML=`<label>${v}<input autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="20"></label><button class="go">Check</button>`;
  const w=f.querySelector('input');f.onsubmit=e=>{e.preventDefault();const s=rein(w.value);if(!s)return;
    if(s===g.w.toLowerCase()){const n=falsch.length?1:2;S.got[g.id]=n;Konto.punkte(G.id+'-'+g.id,n);tip=[`${LOB[lobNr++%5]} +${n}`,'ok'];now=null;merk()}else{falsch.push(s);tip=[verbTipp(g.w,v,s),'no']}
    getippt=1;zeig()};$('act').replaceChildren(f);if(getippt)w.focus({preventScroll:true});getippt=0}
/* Aufwärmen: Paare antippen, sechs auf einmal */
let links=null,fehlW=null;
function warm(){const b0=S.w||{r:0,ok:[],ord:[]},n=6,l=G.warm.slice(b0.r*n,b0.r*n+n);if(b0.ord.length!==l.length)b0.ord=mix(l.map((_,i)=>i));S.w=b0;
  const b=karte([],`<h2>Warm-up</h2><div class="paare"><div>${l.map((x,i)=>`<button data-l="${i}" class="${b0.ok.includes(i)?'ok':links===i?'an':''}"${b0.ok.includes(i)?' disabled':''}>${x[0]}</button>`).join('')}</div><div>${b0.ord.map(i=>`<button data-r="${i}" class="${b0.ok.includes(i)?'ok':fehlW===i?'no':''}"${b0.ok.includes(i)?' disabled':''}>${l[i][1]}</button>`).join('')}</div></div>`);
  b.querySelectorAll('[data-l]').forEach(k=>k.onclick=()=>{links=+k.dataset.l;fehlW=null;zeig()});
  b.querySelectorAll('[data-r]').forEach(k=>k.onclick=()=>{const i=+k.dataset.r;if(links===null)return;if(i===links){b0.ok.push(i);if(!b0.f)b0.f=[];if(!b0.f.includes(i))Konto.punkte(`${G.id}-w-${b0.r*n+i}`,1);links=null;fehlW=null}else{(b0.f=b0.f||[]).push(links);fehlW=i}merk();zeig()});
  if(b0.ok.length===l.length)b.append(knopf((b0.r+1)*n<G.warm.length?'Next':'Start the story',()=>{links=fehlW=null;if((b0.r+1)*n<G.warm.length){S.w={r:b0.r+1,ok:[],ord:[]};merk();zeig(1)}else{S.w=null;S.warmOk=1;S.letzte=null;teil(0);merk()}}))}
function ende(){const l=S.p+1===G.teile.length,b=karte(l?[G.cover]:[],l?`<h2>The end</h2><p>${G.titel}</p>`:`<h2>Part ${S.p+1} done</h2>`);
  if(l){b.append(U.length?knopf('Exercises',()=>geh({ph:'ueb'})):knopf('Extra points',extraStart));const a=document.createElement('a');a.className='btn wide';a.href='../';a.textContent='Home';b.append(a)}
  else b.append(knopf(ty(`Part ${S.p+2}: ${G.teile[S.p+1].t}`),()=>teil(S.p+1)))}
/* mehrere Übungen zu je zehn Sätzen */
const punkteU=u=>E.slice(u*10,u*10+10).reduce((a,_,i)=>a+Konto.hat(`${G.id}-x-${u*10+i}`),0);
function ueb(){const b=karte([],`<h2>Exercises</h2><div class="list">${U.map((t,u)=>`<button data-u="${u}"><span>${u+1}. ${t}</span><span>${punkteU(u)?punkteU(u)+' of 10':''}</span></button>`).join('')}</div>`);
  b.querySelectorAll('[data-u]').forEach(k=>k.onclick=()=>extraStart(+k.dataset.u))}
function extraStart(u){u=U.length?+u||0:0;S.x={u,ord:mix(U.length?E.slice(u*10,u*10+10).map((_,i)=>u*10+i):E.map((_,i)=>i)),ans:{}};if(!U.length)S.letzte=null;merk();geh({ph:'extra'})}
function extra(){const n=S.x.ord.filter((q,i)=>S.x.ans['0-'+i]===E[q][3]).length,voll=S.x.ord.every((_,i)=>S.x.ans['0-'+i]);
  const b=karte([],`<h2>${U.length?U[S.x.u]:'Extra points'}</h2>${zeilen(S.x.ord,E,S.x.ans,0,G.erkl)}${voll?`<p class="big" style="margin-top:16px">${n} of ${S.x.ord.length}</p>`:''}`);
  b.querySelectorAll('[data-k]').forEach(k=>k.onclick=()=>{const i=+k.dataset.k.split('-')[1],q=E[S.x.ord[i]],w=wahl(q[3],q[4])[+k.dataset.j];S.x.ans['0-'+i]=w;if(w===q[3])Konto.punkte(`${G.id}-x-${S.x.ord[i]}`,1);merk();zeig()});
  if(voll){if(U.length){const u=S.x.u;b.append(u+1<U.length?knopf(ty(`Exercise ${u+2}: ${U[u+1]}`),()=>extraStart(u+1)):knopf('Exercises',()=>geh({ph:'ueb'})))}b.append(knopf('Again',()=>extraStart(S.x.u),U.length?'wide':undefined));const a=document.createElement('a');a.className='btn wide';a.href='../';a.textContent='Home';b.append(a)}}
vorladen([G.cover,...G.teile.flatMap(t=>t.s.flatMap(x=>x.b))]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies(G.id)||{})};if(!G.teile[S.p]||(S.ph==='lesen'&&!G.teile[S.p].s[S.i])||(S.ph==='extra'&&!S.x)||(S.ph==='warm'&&!G.warm)||!['cover','lesen','ende','extra','ueb','warm'].includes(S.ph))S={...S,ph:'cover',p:0,i:0,letzte:null};
  document.querySelectorAll('noscript').forEach(n=>n.remove());
  const h=/^#u(\d)$/.exec(location.hash);if(h&&U[h[1]-1]){history.replaceState(null,'',location.pathname);if(S.ph==='lesen')S.letzte=[S.ph,S.p,S.i];extraStart(h[1]-1)}else zeig()});
}
