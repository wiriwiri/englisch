/* Test: T={cover,themen:[{t,link}],Q:[[thema,deutsch,[wörter],satzzeichen,[falsche]]]}. Ohne Hilfe, Auswertung am Ende. */
{
const Q=T.Q,PRO=4,STUFE=n=>n===PRO?['sitzt','gut']:n===PRO-1?['fast','mittel']:['noch üben','schwach'];
const satz=(w,z)=>w.map(x=>x.replace(/_/g,' ')).join(' ')+z;
const regel=q=>{const w=q[2];return[
  ()=>/^Do(es)?$/.test(w[0])?'Frage: Do I, you, we, they … have to? Does he, she, it … have to?':w.includes('has')?'Bei he, she, it: has to':'Bei I, you, we, they: have to',
  ()=>(w.includes("doesn't")?"Bei he, she, it: doesn't have to":"Bei I, you, we, they: don't have to")+' (= nicht müssen)',
  ()=>w.includes('not')?'must not = nicht dürfen. Danach kommt das Verb ohne „to“.':'Nach must kommt das Verb ohne „to“.',
  ()=>"Nach can und can't kommt immer die Grundform ohne „to“.",
  ()=>w.includes('many')?'Das kann man zählen (eins, zwei, drei …): many':'Das kann man nicht zählen: much'][q[0]]()};
const frisch=()=>({scr:'cover',q:[],ord:[],a:[],cur:[],hist:[]});
let S;
const merk=()=>Konto.schreib('test',S);
const offen=()=>S.q.length>0&&S.a.length<S.q.length;
const karten=n=>[...Q[n][2],...Q[n][4]];
function los(){const alt=S.q,q=mix(T.themen.flatMap((_,t)=>{const l=mix(Q.map((_,i)=>i).filter(i=>Q[i][0]===t));return[...l.filter(i=>!alt.includes(i)),...l.filter(i=>alt.includes(i))].slice(0,PRO)}));
  S={...S,scr:'frage',q,a:[],cur:[],ord:q.map(n=>{const k=karten(n),l=Q[n][2].length;let o;do o=mix(k.map((_,i)=>i));while(o.slice(0,l).every((x,i)=>x===i));return o})};merk();zeig(1)}
function zeig(oben){$('top').replaceChildren();({cover,frage,ergebnis})[S.scr]();if(oben)scrollTo(0,0)}
const karte=(b,h)=>{fuelle(b,h);return $('card').querySelector('.in')};
const zurueck=t=>{$('top').append(knopf('Back to start',()=>{S.scr='cover';merk();zeig(1)},'btn'));const s=document.createElement('span');s.textContent=t;$('top').append(s)};
const marke=n=>{const[a,b]=STUFE(n);return`<span class="stufe ${b}" lang="de">${a}</span>`};
function cover(){$('top').innerHTML='<a class="btn" href="../">Home</a>';const p=document.createElement('span');p.textContent=pkt(Konto.summe);$('top').append(p);
  const h=S.hist,b=karte([T.cover],`<h1>Test</h1><p lang="de">20 Sätze. Tippe die Wörter in der richtigen Reihenfolge an. Zwei Wörter bleiben übrig.</p>${h.length?`<ul class="plain">${[...h].reverse().map(x=>`<li>${x.d.split('-').reverse().join('.')}: <b>${x.n.reduce((a,c)=>a+c,0)} of 20</b></li>`).join('')}</ul>`:''}`);
  if(offen())b.append(knopf('Continue',()=>{S.scr='frage';merk();zeig(1)}),knopf('New test',los,'wide'));
  else{b.append(knopf('Start',los));if(h.length)b.append(knopf('Last result',()=>{S.scr='ergebnis';merk();zeig(1)},'wide'))}}
function frage(){const i=S.a.length,n=S.q[i],q=Q[n],k=karten(n),o=S.ord[i];zurueck(`${i+1} of ${S.q.length}`);
  const b=karte([],`<div class="balken"><i style="width:${100*i/S.q.length}%"></i></div><h2 lang="de">${q[1]}</h2><div class="satz" aria-live="polite">${S.cur.map((x,j)=>`<button data-weg="${j}">${k[x].replace(/_/g,' ')}</button>`).join('')}</div><div class="worte">${o.map(x=>`<button data-x="${x}"${S.cur.includes(x)?' class="leer" disabled':''}>${k[x].replace(/_/g,' ')}</button>`).join('')}</div>`);
  b.querySelectorAll('[data-x]').forEach(e=>e.onclick=()=>{S.cur.push(+e.dataset.x);merk();zeig()});
  b.querySelectorAll('[data-weg]').forEach(e=>e.onclick=()=>{S.cur.splice(+e.dataset.weg,1);merk();zeig()});
  const w=knopf(i+1<S.q.length?'Next':'Finish',()=>{S.a.push(S.cur.map(x=>k[x]));S.cur=[];if(S.a.length===S.q.length)fertig();merk();zeig(1)});w.disabled=S.cur.length!==q[2].length;b.append(w)}
const ok=i=>satz(S.a[i],'')===satz(Q[S.q[i]][2],'');
function fertig(){S.scr='ergebnis';const n=T.themen.map((_,t)=>S.q.filter((x,i)=>Q[x][0]===t&&ok(i)).length);
  S.q.forEach((x,i)=>{if(ok(i))Konto.punkte('test-'+x,1)});S.hist.push({d:heute(),n});S.hist=S.hist.slice(-20)}
function ergebnis(){zurueck(pkt(Konto.summe));const h=S.hist.at(-1),v=S.hist.at(-2),f=S.q.map((n,i)=>[n,i]).filter(([,i])=>!ok(i));
  const b=karte([],`<h2>Your result</h2><p class="big">${h.n.reduce((a,c)=>a+c,0)} of 20</p><ul class="plain themen">${T.themen.map((t,i)=>`<li><span>${t.t}<br><small>${h.n[i]} of ${PRO}${v?`, last time ${v.n[i]}`:''}</small></span>${h.n[i]===PRO&&v&&v.n[i]===PRO?'<span class="stufe gut" lang="de">sitzt sicher</span>':marke(h.n[i])}${h.n[i]<PRO?`<a class="btn" href="../${t.link}">Practise</a>`:''}</li>`).join('')}</ul>
  ${f.length?`<h2 class="again">Look again</h2>${f.map(([n,i])=>`<div class="fehl"><p lang="de">${Q[n][1]}</p><p class="no">✗ ${satz(S.a[i],Q[n][3])}</p><p class="ok">✓ ${satz(Q[n][2],Q[n][3])}</p><p class="small" lang="de">${regel(Q[n])}</p></div>`).join('')}`:''}`);
  b.append(knopf('New test',los))}
vorladen([T.cover]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies('test')||{})};if((S.scr==='frage'&&!offen())||(S.scr==='ergebnis'&&!S.hist.length)||S.q.some(n=>!Q[n])||!['cover','frage','ergebnis'].includes(S.scr))S={...frisch(),hist:S.hist||[]};
  document.querySelectorAll('noscript').forEach(n=>n.remove());zeig()});
}
