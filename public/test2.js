/* Test zum Eintippen: T={cover,themen:[{t,link}],Q:[[thema,deutsch,davor,danach,[richtige],hilfe]]} */
{
const Q=T.Q,PRO=4,STUFE=n=>n===PRO?['sitzt','gut']:n===PRO-1?['fast','mittel']:['noch üben','schwach'];
const frisch=()=>({scr:'cover',q:[],a:[],hist:[]});
let S;
const rein=s=>String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
/* höchstens ein Tippfehler: Buchstabe zu viel, zu wenig, falsch oder zwei vertauscht */
const fast=(a,b)=>{if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);
  return x.slice(1)===y||x===y.slice(1)||x.slice(1)===y.slice(1)||x.length>1&&x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)};
/* 2 = richtig, 1 = richtig mit Tippfehler, 0 = falsch. Bei must zählt jede Form genau. */
const wert=(q,s)=>{const e=rein(s),r=q[4].map(rein);if(!e)return 0;if(r.includes(e))return 2;if(q[5]||BW[e])return 0;return r.some(x=>x.length>4&&fast(e,x))?1:0};
const grund=(q,s)=>{const r=q[4][0],e=rein(s);if(q[5])return/ to /.test(' '+e+' ')?'Nach must kommt kein „to“.':r.includes('not')?'must not = nicht dürfen. Danach kommt die Grundform.':'must = müssen. Danach kommt die Grundform ohne „to“.';
  return(e==='also'?'also = auch. ':BW[e]?`${e} = ${BW[e]}. `:'')+`Hier passt: ${r.toLowerCase()} = ${BW[r.toLowerCase()]}`};
const merk=()=>Konto.schreib('test2',S);
const offen=()=>S.q.length>0&&S.a.length<S.q.length;
function los(){const alt=S.q,q=mix(T.themen.flatMap((_,t)=>{const l=mix(Q.map((_,i)=>i).filter(i=>Q[i][0]===t));return[...l.filter(i=>!alt.includes(i)),...l.filter(i=>alt.includes(i))].slice(0,PRO)}));S={...S,scr:'frage',q,a:[]};merk();zeig(1)}
function zeig(oben){$('top').replaceChildren();({cover,frage,ergebnis})[S.scr]();if(oben)scrollTo(0,0)}
const karte=(b,h)=>{fuelle(b,h);return $('card').querySelector('.in')};
const zurueck=t=>{$('top').append(knopf('Back to start',()=>{S.scr='cover';merk();zeig(1)},'btn'));const s=document.createElement('span');s.textContent=t;$('top').append(s)};
function cover(){$('top').innerHTML='<a class="btn" href="../">Home</a>';const p=document.createElement('span');p.textContent=pkt(Konto.summe);$('top').append(p);
  const h=S.hist,b=karte([T.cover],`<h1>${T.titel}</h1><p lang="de">20 Sätze. Schreib das fehlende Wort hinein.</p>${h.length?`<ul class="plain">${[...h].reverse().map(x=>`<li>${x.d.split('-').reverse().join('.')}: <b>${x.n.reduce((a,c)=>a+c,0)} of 20</b></li>`).join('')}</ul>`:''}`);
  if(offen())b.append(knopf('Continue',()=>{S.scr='frage';merk();zeig(1)}),knopf('New test',los,'wide'));
  else{b.append(knopf('Start',los));if(h.length)b.append(knopf('Last result',()=>{S.scr='ergebnis';merk();zeig(1)},'wide'))}}
function frage(){const i=S.a.length,q=Q[S.q[i]];zurueck(`${i+1} of ${S.q.length}`);
  const b=karte([],`<div class="balken"><i style="width:${100*i/S.q.length}%"></i></div><p class="small" lang="de">${q[1]}</p><form id="f"><p class="tipp">${q[2]} <input id="w" aria-label="Missing word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30"${q[5]?' class="lang"':''}>${/^[,.!?]/.test(q[3])?'':' '}${q[3]}</p>${q[5]?`<p class="small">(${q[5]})</p>`:''}<button class="go wide" disabled>${i+1<S.q.length?'Next':'Finish'}</button></form>`);
  const w=$('w'),k=b.querySelector('.go'),weiter=s=>{S.a.push(s);if(S.a.length===S.q.length)fertig();merk();zeig(1)};
  w.oninput=()=>{k.disabled=!rein(w.value)};$('f').onsubmit=e=>{e.preventDefault();if(rein(w.value))weiter(w.value.trim())};
  b.append(knopf('I don’t know',()=>weiter(''),'wide'));w.focus({preventScroll:true})}
function fertig(){S.scr='ergebnis';const ok=S.q.map((x,i)=>wert(Q[x],S.a[i])>0),n=T.themen.map((_,t)=>S.q.filter((x,i)=>Q[x][0]===t&&ok[i]).length);
  S.q.forEach((x,i)=>{if(ok[i])Konto.punkte('test2-'+x,2)});S.hist.push({d:heute(),n});S.hist=S.hist.slice(-20)}
const satz=(q,w)=>`${q[2]} <b>${w}</b>${/^[,.!?]/.test(q[3])?'':' '}${q[3]}`;
function ergebnis(){zurueck(pkt(Konto.summe));const h=S.hist.at(-1),v=S.hist.at(-2),l=S.q.map((n,i)=>[Q[n],S.a[i],wert(Q[n],S.a[i])]),f=l.filter(x=>!x[2]),t=l.filter(x=>x[2]===1);
  const b=karte([],`<h2>Your result</h2><p class="big">${h.n.reduce((a,c)=>a+c,0)} of 20</p><ul class="plain themen">${T.themen.map((x,i)=>{const[a,c]=h.n[i]===PRO&&v&&v.n[i]===PRO?['sitzt sicher','gut']:STUFE(h.n[i]);return`<li><span>${x.t}<br><small>${h.n[i]} of ${PRO}${v?`, last time ${v.n[i]}`:''}</small></span><span class="stufe ${c}" lang="de">${a}</span>${h.n[i]<PRO?`<a class="btn" href="../${x.link}">Practise</a>`:''}</li>`}).join('')}</ul>
  ${f.length?`<h2 class="again">Look again</h2>${f.map(([q,s])=>`<div class="fehl"><p lang="de">${q[1]}</p><p class="no">✗ ${s?esc(s):'. . .'}</p><p class="ok">✓ ${satz(q,q[4][0])}</p><p class="small" lang="de">${grund(q,s)}</p></div>`).join('')}`:''}
  ${t.length?`<h2 class="again">Spelling</h2>${t.map(([q,s])=>`<div class="fehl"><p>${esc(s)} → <b>${q[4].find(x=>fast(rein(s),rein(x))).toLowerCase()}</b></p></div>`).join('')}`:''}`);
  b.append(knopf('New test',los))}
vorladen([T.cover]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies('test2')||{})};if((S.scr==='frage'&&!offen())||(S.scr==='ergebnis'&&!S.hist.length)||S.q.some(n=>!Q[n])||!['cover','frage','ergebnis'].includes(S.scr))S={...frisch(),hist:S.hist||[]};
  document.querySelectorAll('noscript').forEach(n=>n.remove());zeig()});
}
