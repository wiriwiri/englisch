/* Großer Test: 50 Sätze zum Eintippen, 10 auf einer Seite. Jede Antwort wird sofort geprüft und zählt nur einmal. */
{
const Q=T.Q,V=2,SEITE=10,PRO=T.themen.map((_,t)=>T.gruppen.reduce((a,g)=>a+(g[0]===t?g[1]:0),0)),STUFE=(n,t)=>n>=PRO[t]*.9?['sitzt','gut']:n>=PRO[t]*.7?['fast','mittel']:['noch üben','schwach'];
const frisch=()=>({v:V,scr:'cover',s:0,q:[],a:{},hist:[]});
let S;
const merk=()=>Konto.schreib('test3',S);
const offen=()=>S.q.length>0&&S.q.some((_,i)=>!(i in S.a))||S.fertig===0;
const ok=i=>i in S.a&&wert(Q[S.q[i]],S.a[i])>0;
function los(){const alt=S.q,je=T.gruppen.flatMap(([,z],g)=>{const l=mix(Q.map((_,i)=>i).filter(i=>Q[i][6]===g));return mix([...l.filter(i=>!alt.includes(i)),...l.filter(i=>alt.includes(i))].slice(0,z))});
  const q=[];for(let s=0;s<5;s++)q.push(...mix(je.filter((_,i)=>i%5===s)));S={...S,scr:'seite',s:0,q,a:{},fertig:0};merk();zeig(1)}
function zeig(oben){$('top').replaceChildren();({cover,seite,ergebnis})[S.scr]();if(oben)scrollTo(0,0)}
const karte=(b,h)=>{fuelle(b,h);return $('card').querySelector('.in')};
const zurueck=t=>{$('top').append(knopf('Back to start',()=>{S.scr='cover';merk();zeig(1)},'btn'));const s=document.createElement('span');s.id='stand';s.textContent=t;$('top').append(s)};
function cover(){$('top').innerHTML='<a class="btn" href="../">Home</a>';const p=document.createElement('span');p.textContent=pkt(Konto.summe);$('top').append(p);
  const h=S.hist,b=karte([T.cover],`<h1>${T.titel}</h1><p lang="de">50 Sätze, 10 auf jeder Seite. Schreib das fehlende Wort hinein und tippe auf „Check“. Wenn du es nicht weißt, schreib ein Fragezeichen. Für jede richtige Antwort bekommst du einen Punkt.</p>${h.length?`<ul class="plain">${[...h].reverse().map(x=>`<li>${x.d.split('-').reverse().join('.')}: <b>${x.n.reduce((a,c)=>a+c,0)} of 50</b></li>`).join('')}</ul>`:''}`);
  if(offen())b.append(knopf('Continue',()=>{S.scr='seite';merk();zeig(1)}),knopf('New test',los,'wide'));
  else{b.append(knopf('Start',los));if(h.length)b.append(knopf('Last result',()=>{S.scr='ergebnis';merk();zeig(1)},'wide'))}}
const luft=q=>/^[,.!?]/.test(q[3])?'':' ';
function zeile(i){const q=Q[S.q[i]],nr=`<p class="small" lang="de">${i+1}. ${q[1]}</p>`;
  if(!(i in S.a))return`${nr}<form><p class="tipp">${q[2]} <input data-w aria-label="Missing word, number ${i+1}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30"${q[5]?' class="lang"':''}>${luft(q)}${q[3]}</p><div class="pruef">${q[5]?`<span class="small">(${q[5]})</span>`:'<span></span>'}<button>Check</button></div></form>`;
  const w=wert(q,S.a[i]),e=rein(S.a[i]),r=w?q[4].find(x=>w===2?rein(x)===e:fast(e,rein(x))):q[4][0];
  return`${nr}<p class="tipp fest">${q[2]} <b class="${w?'ok':'no'}">${r}</b>${luft(q)}${q[3]}</p>`+(w?`<p class="${'ok'}">✓ +1${w===1?` · ${esc(S.a[i])} → ${r.toLowerCase()}`:''}</p>`:`<p class="no">✗ ${e?esc(S.a[i]):'. . .'}</p><p class="erkl" lang="de">${grund(q,S.a[i])}</p>`)}
function seite(){const von=S.s*SEITE,ids=S.q.slice(von,von+SEITE).map((_,j)=>von+j);
  const stand=()=>`${S.q.filter((_,i)=>ok(i)).length} right`;zurueck(stand());
  const b=karte([],`<div class="balken"><i style="width:${100*S.s/5}%"></i></div><h2>Page ${S.s+1} of 5</h2>${ids.map(i=>`<div class="zeile" data-i="${i}">${zeile(i)}</div>`).join('')}`);
  const weiter=()=>{if(ids.every(i=>i in S.a)&&!b.querySelector('.go'))b.append(knopf(S.s<4?'Next page':'Result',()=>{if(S.s<4)S.s++;else fertig();merk();zeig(1)}))};
  b.querySelectorAll('form').forEach(f=>f.onsubmit=e=>{e.preventDefault();const z=f.closest('.zeile'),i=+z.dataset.i,w=f.querySelector('input').value.trim();if(!w||i in S.a)return;
    S.a[i]=w;if(ok(i))Konto.punkte('test3-'+S.q[i],1);merk();z.innerHTML=ty(zeile(i));$('stand').textContent=stand();weiter();
    let n=z.nextElementSibling;while(n&&!n.querySelector('input'))n=n.nextElementSibling;n=n&&n.querySelector('input');if(n)n.focus();else document.activeElement?.blur()});
  weiter()}
function fertig(){S.scr='ergebnis';S.fertig=1;S.hist.push({d:heute(),n:T.themen.map((_,t)=>S.q.filter((x,i)=>Q[x][0]===t&&ok(i)).length)});S.hist=S.hist.slice(-20)}
function ergebnis(){zurueck(pkt(Konto.summe));const h=S.hist.at(-1),v=S.hist.at(-2),f=S.q.map((n,i)=>[Q[n],S.a[i],i]).filter(([,,i])=>!ok(i)),t=S.q.map((n,i)=>[Q[n],S.a[i]]).filter(([q,s])=>wert(q,s)===1);
  const z={};f.forEach(([q,s])=>{const r=q[4][0],k=q[5]&&!/^must/.test(r)?(/have to|has to/.exec(r)?r.match(/^(don't |doesn't )?(have|has) to/)[0]:r.split(' ')[0]):q[5]?/ to /.test(' '+rein(s)+' ')?'must to …':q[4][0].includes('not')?'must not':'must':q[4][0].toLowerCase();z[k]=(z[k]||0)+1});
  const w=Object.entries(z).sort((a,b)=>b[1]-a[1]);
  const b=karte([],`<h2>Your result</h2><p class="big">${h.n.reduce((a,c)=>a+c,0)} of 50</p><ul class="plain themen">${T.themen.map((x,i)=>{const[a,c]=STUFE(h.n[i],i);return`<li><span>${x.t}<br><small>${h.n[i]} of ${PRO[i]}${v?`, last time ${v.n[i]}`:''}</small></span><span class="stufe ${c}" lang="de">${a}</span>${h.n[i]<PRO[i]*.9?`<a class="btn" href="../${x.link}">Practise</a>`:''}</li>`}).join('')}</ul>
  ${w.length?`<h2 class="again" lang="de">Diese Wörter noch üben</h2><p class="woerter">${w.map(([k,n])=>`<span><b>${k}</b> ${n}×</span>`).join('')}</p><h2 class="again">Look again</h2>${f.map(([q,s])=>`<div class="fehl"><p lang="de">${q[1]}</p><p class="no">✗ ${q[2]} ${esc(s)}${luft(q)}${q[3]}</p><p class="ok">✓ ${q[2]} ${q[4][0]}${luft(q)}${q[3]}</p><p class="small" lang="de">${grund(q,s)}</p></div>`).join('')}`:'<p class="big">Brrrp!</p>'}
  ${t.length?`<h2 class="again">Spelling</h2>${t.map(([q,s])=>`<div class="fehl"><p>${esc(s)} → <b>${q[4].find(x=>fast(rein(s),rein(x))).toLowerCase()}</b></p></div>`).join('')}`:''}`);
  b.append(knopf('New test',los))}
vorladen([T.cover]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies('test3')||{})};if(S.v!==V)S=frisch();if((S.scr==='seite'&&!offen())||(S.scr==='ergebnis'&&!S.hist.length)||S.q.some(n=>!Q[n])||!['cover','seite','ergebnis'].includes(S.scr))S={...frisch(),hist:S.hist||[]};
  document.querySelectorAll('noscript').forEach(n=>n.remove());zeig()});
}
