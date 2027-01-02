/* Training: T={id,titel,cover,art,Q:[50 Sätze],pic:[6 Bilder]} */
{
const Q=T.Q,N=5,NAME=r=>r<N?`Round ${r+1}`:'Last check',NEED=r=>r<N?8:10;
const frisch=()=>({scr:'cover',r:0,open:0,blocks:[],ans:{},hist:{},err:{},solid:0,fin:1});
let S;
const merk=()=>Konto.schreib(T.id,S);
const letzte=()=>{const schwer=Object.keys(S.err).map(Number).filter(n=>Q[n]).sort((a,b)=>S.err[b]-S.err[a]).slice(0,5),rest=mix(Q.map((_,i)=>i).filter(i=>!schwer.includes(i)));return mix([...schwer,...rest.slice(0,10-schwer.length)])};
const los=r=>{Object.assign(S,{scr:'runde',r,ans:{},fin:0,blocks:[r<N?mix(Array.from({length:10},(_,i)=>r*10+i)):letzte()]});merk();zeig(1)};
function zeig(oben){$('top').replaceChildren();({cover,runde,fertig,punkte})[S.scr]();if(oben)scrollTo(0,0)}
const zurueck=t=>{$('top').append(knopf('Back to start',()=>{S.scr='cover';merk();zeig(1)},'btn'));if(t){const s=document.createElement('span');s.textContent=t;$('top').append(s)}};
const karte=(b,h)=>{fuelle(b,h);return $('card').querySelector('.in')};
const bsp=()=>`<div class="ex">${BEISPIEL[T.art]}</div>`;
function cover(){const an=S.blocks.length&&!S.fin,p=document.createElement('span');$('top').innerHTML='<a class="btn" href="../">Home</a>';p.textContent=pkt(Konto.summe);$('top').append(p);
  const b=karte([T.cover],`<h1>${T.titel}</h1>${bsp()}<div class="list">${Array.from({length:N+1},(_,r)=>{const h=(S.hist[r]||[]).at(-1);return`<button data-r="${r}"${r>S.open?' disabled':''}><span>${NAME(r)}</span><span>${h?h.n+' of 10':''}</span></button>`}).join('')}</div>`);
  const weiter=()=>{S.scr='runde';merk();zeig(1)};
  b.querySelectorAll('[data-r]').forEach(k=>k.onclick=()=>an&&+k.dataset.r===S.r?weiter():los(+k.dataset.r));
  b.append(knopf(an?'Continue':S.solid?'Last check again':'Start',()=>an?weiter():los(S.open)));
  if(Object.keys(S.hist).length)b.append(knopf('My points',()=>{S.scr='punkte';zeig(1)},'wide'))}
function runde(){zurueck(NAME(S.r));const b=karte([],bsp()+S.blocks.map((bl,n)=>(n?`<h2 class="again" id="b${n}">One more time</h2>`:'')+(T.tipp?tippzeilen:zeilen)(bl,Q,S.ans,n,T.erkl)).join(''));
  b.querySelectorAll('[data-k]').forEach(k=>k.onclick=()=>{const[x,y]=k.dataset.k.split('-'),q=Q[S.blocks[x][y]];antwort(k.dataset.k,wahl(q[3],q[4]||'')[+k.dataset.j])});
  b.querySelectorAll('[data-f]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const w=rein(f.querySelector('input').value),k=f.dataset.f;if(!w)return;const alt={};b.querySelectorAll('[data-f]').forEach(x=>alt[x.dataset.f]=x.querySelector('input').value);antwort(k,w);
    const neu=[...$('card').querySelectorAll('[data-f]')];neu.forEach(x=>x.querySelector('input').value=alt[x.dataset.f]||'');const nach=neu.find(x=>x.dataset.f.split('-')[0]===k.split('-')[0]&&+x.dataset.f.split('-')[1]>+k.split('-')[1]);if(nach)nach.querySelector('input').focus()});
  const n=S.blocks.length-1;if(S.blocks[n].every((_,i)=>S.ans[n+'-'+i]))b.append(knopf('Next',ende))}
function antwort(k,w){const[b,i]=k.split('-').map(Number),n=S.blocks[b][i];if(S.ans[k])return;S.ans[k]=w;if(w!==Q[n][3])S.err[n]=(S.err[n]||0)+1;
  const bl=S.blocks[b];let neu=0;if(b===S.blocks.length-1&&bl.every((_,x)=>S.ans[b+'-'+x])){const f=bl.filter((q,x)=>S.ans[b+'-'+x]!==Q[q][3]);if(f.length){S.blocks.push(mix(f));neu=1}}
  merk();zeig();if(neu)$('b'+(b+1)).scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function ende(){const r=S.r,n=S.blocks[0].filter((q,i)=>S.ans['0-'+i]===Q[q][3]).length;(S.hist[r]=S.hist[r]||[]).push({d:heute(),n});S.hist[r]=S.hist[r].slice(-20);
  Konto.punkte(`${T.id}-${r}-${heute()}`,n);if(n>=NEED(r)){if(r<N)S.open=Math.max(S.open,r+1);else S.solid=1}S.fin=1;S.scr='fertig';merk();zeig(1)}
function fertig(){zurueck(pkt(Konto.summe));const r=S.r,n=S.hist[r].at(-1).n,ok=n>=NEED(r);
  const b=karte(ok?[T.pic[r]]:[],`<h2>${ok?r<N?NAME(r)+' done!':`You did it! ${T.erkl?T.titel:paar(Q[0][3])[0]} is solid.`:'Almost!'}</h2><p class="big">${n} of 10</p>${ok?'':`<p>You need ${NEED(r)} of 10. One more round!</p>`}`);
  b.append(ok?r<N?knopf(NAME(r+1),()=>los(r+1)):knopf('Last check again',()=>los(N)):knopf('Again',()=>los(r)))}
function punkte(){zurueck();const schwer=Object.keys(S.err).map(Number).filter(n=>Q[n]).sort((a,b)=>S.err[b]-S.err[a]);
  karte([],`<h2>My points</h2><ul class="plain">${Object.keys(S.hist).map(r=>`<li>${NAME(+r)}: ${S.hist[r].map(h=>h.n+' of 10').join(', ')}</li>`).join('')}</ul>${schwer.length?`<h2 class="again">Difficult sentences</h2><ul class="plain">${schwer.map(n=>`<li>${Q[n][0]}${Q[n][1]} <b>${Q[n][3]}</b>${/^,/.test(Q[n][2])?'':' '}${Q[n][2]} (wrong: ${S.err[n]}×)</li>`).join('')}</ul>`:''}`)}
vorladen([T.cover,...T.pic]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies(T.id)||{})};if((S.scr==='runde'&&!S.blocks.length)||(S.scr==='fertig'&&!(S.hist[S.r]||[]).length)||!['cover','runde','fertig','punkte'].includes(S.scr))S.scr='cover';zeig()});
}
