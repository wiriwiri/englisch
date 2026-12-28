/* gemeinsame Bausteine */
const $=id=>document.getElementById(id);
const ty=s=>s.replace(/'/g,'’');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const paar=w=>/n't/.test(w)?["don't have to","doesn't have to"]:['have to','has to'];
const knopf=(t,f,c='go wide')=>{const b=document.createElement('button');b.className=c;b.textContent=t;b.onclick=f;return b};
const heute=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const LOB=['Right!','Exactly!','Yes!','Great!','Brrrp! (That means yes.)'];let lobNr=0;
const BILD={bag:'Capybara and Wiriwiri in the school bag',bath:'Capybara in the bath',box:'Wiriwiri looks at a box with an eye in it',cuddle:'Wiriwiri sleeps next to Capybara',door:'Capybara and Wiriwiri at the door',food:'Capybara eats flowers',islands:'Only two ears and a nose in the foam',out:'Capybara sits on a broken box',shake:'Capybara shakes his head in the bath',suitcase:'Wiriwiri on his red suitcase'};
const MOND='<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The moon over the night pool"><rect width="600" height="400" fill="#1c3a6e"/><circle cx="430" cy="92" r="46" fill="#ffe9a3"/><path d="M0 210h600v190H0z" fill="#1f8fa8"/><path d="M0 210h600v12H0z" fill="#e9dcc0"/><path d="M366 250h128M384 280h92M400 310h60M412 340h36" stroke="#ffe9a3" stroke-width="9" stroke-linecap="round"/><path d="M40 270q30-14 60 0t60 0M90 330q30-14 60 0t60 0M210 296q22-10 44 0t44 0" stroke="#7fd0df" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M150 250c-34 0-40-30-10-34 6-18 66-20 88 0 26 4 28 34 2 34z" fill="#8b5a31"/><circle cx="158" cy="212" r="9" fill="#5c3719"/><circle cx="214" cy="224" r="4" fill="#1d1006"/></svg>';
const bilder=(l,w='')=>!l.length?'':`<div class="pics${l.length>1?' two':''}">${l.map(x=>x==='moon'?MOND:`<img src="${w}img/${x}.jpg" width="1200" height="800" alt="${BILD[x]}">`).join('')}</div>`;
/* Satzliste: jede Zeile mit zwei Knöpfen. q=[davor,wer,danach,richtig,warum] */
const warum=q=>(q[4]?`${q[4]} → `:`${q[1]==='I'?'I':q[1].toLowerCase()} → `)+q[3];
const zeilen=(ids,Q,ans,b)=>ids.map((n,i)=>{const q=Q[n],a=ans[b+'-'+i],ok=a===q[3];
  return ty(`<div class="s"><p>${q[0]}${q[1]} <i class="${a?ok?'ok':'no':''}">${a?q[3]:'&nbsp;. . .&nbsp;'}</i> ${q[2]}</p>${a?`<b class="${ok?'ok':'no'}">${ok?'✓':warum(q)}</b>`:`<div>${paar(q[3]).map((x,j)=>`<button data-k="${b}-${i}" data-j="${j}">${x}</button>`).join('')}</div>`}</div>`)}).join('');
const BEISPIEL={0:"<span>I <b>have to</b> go.</span><span>She <b>has to</b> go.</span>",1:"<span>I <b>don’t have to</b> go. (= muss nicht)</span><span>She <b>doesn’t have to</b> go.</span>"};
/* Karte füllen; dasselbe Bild bleibt stehen, damit nichts flackert */
let bildAlt=null;
const fuelle=(b,h)=>{const c=$('card'),neu=b.join(),alt=c.querySelector('.pics');if(!(alt&&neu&&neu===bildAlt))c.innerHTML=bilder(b,'../')+'<div class="in"></div>';bildAlt=neu;const i=document.createElement('div');i.className='in';i.innerHTML=ty(h);c.querySelector('.in').replaceWith(i)};
const vorladen=l=>addEventListener('load',()=>[...new Set(l)].filter(x=>BILD[x]).forEach(x=>{new Image().src=`../img/${x}.jpg`}));
const pkt=n=>n+(n===1?' point':' points');
