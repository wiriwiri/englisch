/* Drei Formen: T={titel,cover,B:[[ [grund,past,dritte,deutsch] ×6 ]]}. Erst antippen, dann schreiben. */
{
const B=T.B,frisch=()=>({scr:'cover',b:0,ok:{},f:[],o:null,a:{},best:{}});
let S,akt=0,rot=null;
const merk=()=>Konto.schreib('verben',S);
const nr=(b,i)=>b*6+i;
function zeig(oben){$('top').replaceChildren();({cover,tippen,fertig,schreiben,ende})[S.scr]();if(oben)scrollTo(0,0)}
const karte=(b,h)=>{fuelle(b,h);return $('card').querySelector('.in')};
const zurueck=()=>{$('top').append(knopf('Back to start',()=>{S.scr='cover';merk();zeig(1)},'btn'));const s=document.createElement('span');s.textContent=`Block ${S.b+1}`;$('top').append(s)};
const best=(k,n)=>{S.best[k]=Math.max(S.best[k]||0,n)};
function cover(){$('top').innerHTML='<a class="btn" href="../">Home</a>';const p=document.createElement('span');p.textContent=pkt(Konto.summe);$('top').append(p);
  const b=karte([T.cover],`<h1>${T.titel}</h1><div class="list">${B.map((x,i)=>{const t=S.best['t'+i],s=S.best['s'+i];return`<button data-b="${i}"><span>${i+1}. ${x.map(v=>v[0]).join(', ')}</span><span style="white-space:nowrap">${t===undefined?'':t+'/6'}${s===undefined?'':` ✎ ${s}/6`}</span></button>`}).join('')}</div>`);
  b.querySelectorAll('[data-b]').forEach(k=>k.onclick=()=>los(+k.dataset.b))}
function los(b){Object.assign(S,{scr:'tippen',b,ok:{},f:[],o:[mix([0,1,2,3,4,5]),mix([0,1,2,3,4,5])]});akt=0;rot=null;merk();zeig(1)}
/* S.ok[i] = wie viele Formen zu Verb i schon gefunden sind (0, 1, 2) */
function tippen(){zurueck();const V=B[S.b],ok=i=>S.ok[i]||0;if(ok(akt)===2){const n=V.findIndex((_,i)=>ok(i)<2);akt=n<0?0:n}
  const sp=(c)=>S.o[c-1].map(i=>`<button data-c="${c}" data-i="${i}" class="${ok(i)>=c?'ok':rot===c+'-'+i?'no':''}"${ok(i)>=c?' disabled':''}>${V[i][c]}</button>`).join('');
  const b=karte([],`<div class="drei"><div><p class="small">now</p>${V.map((v,i)=>`<button data-g="${i}" class="${ok(i)===2?'ok':i===akt?'an':''}"${ok(i)===2?' disabled':''}>${v[0]}</button>`).join('')}</div><div class="${ok(akt)===0?'dran':''}"><p class="small">yesterday</p>${sp(1)}</div><div class="${ok(akt)===1?'dran':''}"><p class="small">I have …</p>${sp(2)}</div></div><p class="merk"><b>${V[akt][0]}</b> – ${ok(akt)>0?V[akt][1]:'?'} – ? <span class="small" lang="de">(${V[akt][3]})</span></p>`);
  b.querySelectorAll('[data-g]').forEach(k=>k.onclick=()=>{akt=+k.dataset.g;rot=null;zeig()});
  b.querySelectorAll('[data-c]').forEach(k=>k.onclick=()=>{const c=+k.dataset.c,i=+k.dataset.i,d=ok(akt)+1;if(c!==d){rot=null;zeig();return}
    if(V[i][c]===V[akt][c]){if(i!==akt){const o=S.o[c-1],x=o.indexOf(i),y=o.indexOf(akt);[o[x],o[y]]=[o[y],o[x]]}S.ok[akt]=c;rot=null;
      if(c===2&&!S.f.includes(akt))Konto.punkte('verben-'+nr(S.b,akt),1);
      if(V.every((_,j)=>ok(j)===2)){S.scr='fertig';best('t'+S.b,V.filter((_,j)=>!S.f.includes(j)).length)}}
    else{rot=c+'-'+i;if(!S.f.includes(akt))S.f.push(akt)}
    merk();zeig(S.scr==='fertig')})}
const tafel=f=>`<table class="formen">${B[S.b].map((v,i)=>`<tr class="${f.includes(i)?'uebe':''}"><th>${v[0]}</th><td>${v[1]}</td><td>${v[2]}</td><td class="small" lang="de">${v[3]}</td></tr>`).join('')}</table>`;
const naechster=b=>{if(S.b+1<B.length)b.append(knopf(`Block ${S.b+2}`,()=>los(S.b+1),'wide'))};
function fertig(){zurueck();const n=6-S.f.length,b=karte([],`<h2>Block ${S.b+1}</h2><p class="big">${n} of 6</p>${tafel(S.f)}`);
  b.append(knopf('Now write them!',()=>{Object.assign(S,{scr:'schreiben',a:{},o:[mix([0,1,2,3,4,5]),[]]});merk();zeig(1)}),knopf('Again',()=>los(S.b),'wide'));naechster(b)}
const form=s=>rein(String(s).replace('/',' '));
const stimmt=(v,c,s)=>{const e=form(s);return e===form(v[c])||v[0]==='be'&&c===1&&['was','were'].includes(e)};
const gut=i=>{const v=B[S.b][i],a=S.a[i];return!!a&&stimmt(v,1,a[0])&&stimmt(v,2,a[1])};
function schreiben(){zurueck();const V=B[S.b],alle=()=>V.every((_,i)=>S.a[i]);
  const feld=(v,c,a)=>stimmt(v,c,a)?`<b class="ok">${v[c]}</b>`:`<span><s class="no">${esc(a)||'…'}</s> <b class="ok">${v[c]}</b></span>`;
  const b=karte([],`<h2>Write!</h2>${S.o[0].map(i=>{const v=V[i],a=S.a[i];return`<div class="zeile"><p><b class="grund">${v[0]}</b> <span class="small" lang="de">${v[3]}</span></p>${a?`<p class="form2">${feld(v,1,a[0])} – ${feld(v,2,a[1])} ${gut(i)?'<span class="ok">✓ +2</span>':''}</p>`:`<form data-i="${i}" class="form3">${['yesterday','I have …'].map(l=>`<input aria-label="${v[0]}: ${l}" placeholder="${l}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="20">`).join('')}<button>Check</button></form>`}</div>`}).join('')}`);
  b.querySelectorAll('form').forEach(f=>f.onsubmit=e=>{e.preventDefault();const[x,y]=f.querySelectorAll('input'),i=+f.dataset.i;if(!x.value.trim()){x.focus();return}if(!y.value.trim()){y.focus();return}
    const alt={};b.querySelectorAll('form').forEach(z=>alt[z.dataset.i]=[...z.querySelectorAll('input')].map(t=>t.value));
    S.a[i]=[x.value.trim(),y.value.trim()];if(gut(i))Konto.punkte('verben-w-'+nr(S.b,i),2);merk();zeig();
    const neu=[...$('card').querySelectorAll('form')];neu.forEach(z=>z.querySelectorAll('input').forEach((t,j)=>t.value=alt[z.dataset.i][j]));
    const pos=S.o[0].indexOf(i),n=neu.find(z=>S.o[0].indexOf(+z.dataset.i)>pos)||neu[0];if(n)n.querySelector('input').focus()});
  if(alle())b.append(knopf('Result',()=>{best('s'+S.b,V.filter((_,i)=>gut(i)).length);S.scr='ende';merk();zeig(1)}))}
function ende(){zurueck();const f=[0,1,2,3,4,5].filter(i=>!gut(i)),b=karte([],`<h2>Block ${S.b+1}</h2><p class="big">${6-f.length} of 6</p>${tafel(f)}`);
  b.append(knopf('Write again',()=>{Object.assign(S,{scr:'schreiben',a:{},o:[mix([0,1,2,3,4,5]),[]]});merk();zeig(1)},f.length?undefined:'wide'));naechster(b)}
vorladen([T.cover]);
Konto.bereit.then(()=>{S={...frisch(),...(Konto.lies('verben')||{})};if(!B[S.b]||!['cover','tippen','fertig','schreiben','ende'].includes(S.scr)||S.scr!=='cover'&&!S.o)S={...frisch(),best:S.best||{}};
  document.querySelectorAll('noscript').forEach(n=>n.remove());zeig()});
}
