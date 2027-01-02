/* gemeinsame Bausteine */
const $=id=>document.getElementById(id);
const ty=s=>s.replace(/'/g,'’');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const paar=w=>/n't/.test(w)?["don't have to","doesn't have to"]:['have to','has to'];
/* Bindewörter mit deutscher Bedeutung */
const MM=['must','must not'];
const BW={and:'und',but:'aber',because:'weil',so:'deshalb',or:'oder',when:'wenn, als',while:'während (zur gleichen Zeit)',before:'bevor',after:'nachdem',until:'bis',if:'wenn, falls',first:'zuerst','after that':'danach',suddenly:'plötzlich',finally:'endlich'};
const erklB=(w,f)=>`${f} = ${BW[f.toLowerCase()]}. Hier passt: ${BW[w.toLowerCase()]}`;
/* Verben zum Eintippen: Grundform: [he/she/it, Vergangenheit, falsche Form]. Ohne falsche Form = regelmäßig */
const VERB={go:['goes','went','goed'],make:['makes','made','maked'],tell:['tells','told','telled'],say:['says','said','sayed'],have:['has','had','haved'],come:['comes','came','comed'],give:['gives','gave','gived'],eat:['eats','ate','eated'],see:['sees','saw','seed'],take:['takes','took','taked'],
  open:['opens','opened'],jump:['jumps','jumped'],climb:['climbs','climbed'],look:['looks','looked'],shout:['shouts','shouted'],close:['closes','closed'],laugh:['laughs','laughed'],ask:['asks','asked']};
const JETZT=['is','are','am'],heutig=(w,b)=>b==='be'?JETZT.includes(w):w!==VERB[b][1];
const formen=(w,b)=>(b==='be'?['is','was','were']:[w,...[VERB[b][1],VERB[b][0],VERB[b][2]||b,b].filter(x=>x!==w)].slice(0,3)).sort();
/* Tipp nach einem Fehler, ohne die Lösung zu verraten */
const verbTipp=(w,b,e)=>{const v=VERB[b];
  if(e==='sad')return'sad = traurig. Gesucht ist „sagte“, das schreibt man anders.';
  if(heutig(w,b))return JETZT.includes(e)||v&&e===b||v&&e===v[0]?'Gegenwart stimmt. Schau, wer es tut: Bei he, she, it kommt ein -s.':'Das ist jetzt oder passiert immer wieder (today, usually, every day), also Gegenwart.';
  if(b==='be')return e==='was'||e==='were'?'Vergangenheit stimmt. Ist es einer oder sind es mehrere?':'Das war früher, also Vergangenheit.';
  if(e===b||e===v[0])return'Das war früher, also Vergangenheit.';
  if(v[2])return/ed$/.test(e)?`${b} ist unregelmäßig, also nicht mit -ed.`:`${b} ist unregelmäßig. Wie heißt die Vergangenheit?`;
  return`${b} ist regelmäßig: einfach -ed anhängen.`};
const erklV=(w,b)=>heutig(w,b)?`Gegenwart (jetzt oder immer wieder): ${w}`:b==='be'?'was = einer (I, he, she, it). were = mehrere (you, we, they)':VERB[b][2]?`unregelmäßig: ${b} – ${w}`:`regelmäßig mit -ed: ${b} – ${w}`;
/* Auswahl zu einer Lücke: h beginnt mit × und der falschen Form, sonst have/has */
const wahl=(w,h)=>{if(h[0]==='?')return formen(w,h.slice(1));if(h[0]==='~')return[w,h.slice(1)].sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1);if(h[0]!=='×')return paar(w);if(MM.includes(w)&&MM.includes(h.slice(1)))return MM;const f=h.slice(1),l=[w,f];if(f==='much'||f==='many')return['much','many'];if(/^ha(ve|s)$/.test(f)||f==='must')return[w,f].sort();
  if(w==='must not'&&/n't/.test(f)||f==='must not')return l.sort((a,b)=>a==='must not'?-1:1);
  return[...w].reduce((a,c)=>a+c.charCodeAt(0),0)%2?l:l.reverse()};
/* deutsche Erklärung nach einem Fehler */
const erkl=(w,h)=>{if(h[0]==='?')return erklV(w,h.slice(1));if(h[0]==='~')return erklB(w,h.slice(1));if(h[0]!=='×'){if(h.startsWith('does '))return'Nach does kommt immer: have to';return/^(has|doesn)/.test(w)?`Bei he, she, it: ${w}`:`Bei I, you, we, they: ${w}`}
  const f=h.slice(1);
  if(w==='must not'&&f==='must')return'must = müssen. must not = nicht dürfen. Hier ist es verboten.';
  if(w==='must'&&f==='must not')return'must not = nicht dürfen. Hier muss man es tun: must';
  if(/n't have to/.test(w)&&/^ha(s|ve) to$/.test(f))return`${f} = muss. ${w} = muss nicht. Hier ist es nicht nötig.`;
  if(f==='must')return`Hier steht „to“: ${w} to`;
  if(w==='must')return`Hier steht kein „to“: must (wie can)`;
  if(/n't must/.test(f))return`„${f.split(' ').slice(0,2).join(' ')}“ gibt es nicht. Nicht dürfen heißt: must not`;
  if(w==='many')return'Das kann man zählen (eins, zwei, drei …): many';
  if(w==='much')return'Das kann man nicht zählen: much';
  if(w==='must not')return`must not = nicht dürfen. ${f} = nicht müssen. Hier ist es verboten.`;
  if(f==='must not')return`${w} = nicht müssen. must not = nicht dürfen. Hier ist es nicht verboten, nur nicht nötig.`;
  const m=w.replace(/ \S+$/,'');return/ to /.test(f)?`Nach ${m} kommt das Verb ohne „to“: ${w}`:`Nach ${m} kommt immer die Grundform: ${w}`};
const knopf=(t,f,c='go wide')=>{const b=document.createElement('button');b.className=c;b.textContent=t;b.onclick=f;return b};
const heute=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const LOB=['Right!','Exactly!','Yes!','Great!','Brrrp! (That means yes.)'];let lobNr=0;
const BILD={puddle:'Capybara lies in a puddle next to a carrot',hatwake:'Wiriwiri yawns on the head of the snow capybara',achoo:'Capybara sneezes and the snow flies off',burp:'Capybara, full of snow and carrots, with his mouth wide open',crunch:'Capybara, white with snow, eats a carrot',twosnow:'Two white capybaras, one with a hat and one with a scarf',snowhat:'A snow capybara with Wiriwiri as a hat, next to Capybara',snowpaw:'Capybara looks at the snow on his foot',beadbath:'Capybara in the bath with three beads',neck:'Capybara with a very long necklace, Wiriwiri sleeps on beads',mmpf:'Capybara with something in his mouth and a necklace in front of him',string:'Capybara looks at a red and a blue bead',desk:'Capybara sits on the homework on the desk',kitchen:'Capybara blows beads out from under the fridge, one is in the butter',plop:'Beads jump across the floor, Wiriwiri holds the string',underbed:'Wiriwiri sleeps with a blue bead under his paw',detective:'Capybara with sunglasses next to a red suitcase',brrrp:'Wiriwiri lies on the clothes in the suitcase, Capybara looks at him',lift:'Capybara sits in the lift',bigsock:'Capybara looks at a carrot, a big red sock is on the wall',thread:'A red thread on the floor goes to Capybara',sockbag:'Capybara with a carrot in a small red sock',ride:'Capybara and Wiriwiri on the bus',hat:'Wiriwiri sleeps on the sofa with a green sock on his head',pit:'Capybara and Wiriwiri in the ball pit',trunk:'Wiriwiri sleeps in the suitcase',pool:'Capybara lies in the ball pit and the balls roll out',storm:'Balls fly everywhere, one lands in the soup',point:'Capybara catches a ball with his mouth',egg:'Wiriwiri holds a white ball like an egg',sponge:'Capybara with a sponge in his mouth and Wiriwiri with a broom',dust:'Capybara puts dust on the books',line:'Wiriwiri sleeps on the washing line',foam:'Capybara in a mountain of foam in the kitchen',rice:'Rice everywhere, and Capybara has a pot on his head',promise:'Wiriwiri sleeps under a pink blanket next to a broom',bag:'Capybara and Wiriwiri in the school bag',bath:'Capybara in the bath',box:'Wiriwiri looks at a box with an eye in it',cuddle:'Wiriwiri sleeps next to Capybara',door:'Capybara and Wiriwiri at the door',food:'Capybara eats flowers',islands:'Only two ears and a nose in the foam',out:'Capybara sits on a broken box',shake:'Capybara shakes his head in the bath',suitcase:'Wiriwiri on his red suitcase'};
const MOND='<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The moon over the night pool"><rect width="600" height="400" fill="#1c3a6e"/><circle cx="430" cy="92" r="46" fill="#ffe9a3"/><path d="M0 210h600v190H0z" fill="#1f8fa8"/><path d="M0 210h600v12H0z" fill="#e9dcc0"/><path d="M366 250h128M384 280h92M400 310h60M412 340h36" stroke="#ffe9a3" stroke-width="9" stroke-linecap="round"/><path d="M40 270q30-14 60 0t60 0M90 330q30-14 60 0t60 0M210 296q22-10 44 0t44 0" stroke="#7fd0df" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M150 250c-34 0-40-30-10-34 6-18 66-20 88 0 26 4 28 34 2 34z" fill="#8b5a31"/><circle cx="158" cy="212" r="9" fill="#5c3719"/><circle cx="214" cy="224" r="4" fill="#1d1006"/></svg>';
const bilder=(l,w='')=>!l.length?'':`<div class="pics${l.length>1?' two':''}">${l.map(x=>x==='moon'?MOND:`<img src="${w}img/${x}.jpg" width="1200" height="800" alt="${BILD[x]}">`).join('')}</div>`;
/* Satzliste: jede Zeile mit zwei Knöpfen. q=[davor,wer,danach,richtig,warum] */
const warum=q=>q[4]&&'×~?'.includes(q[4][0])?q[3]:(q[4]?`${q[4]} → `:`${q[1]==='I'?'I':q[1].toLowerCase()} → `)+q[3];
const zeilen=(ids,Q,ans,b,e)=>ids.map((n,i)=>{const q=Q[n],a=ans[b+'-'+i],ok=a===q[3];
  return ty(`<div class="s"><p>${q[0]}${q[1]} <i class="${a?ok?'ok':'no':''}">${a?q[3]:'&nbsp;. . .&nbsp;'}</i>${/^,/.test(q[2])?'':' '}${q[2]}</p>${a?`<b class="${ok?'ok':'no'}">${ok?'✓':warum(q)}</b>`:`<div>${wahl(q[3],q[4]||'').map((x,j)=>`<button data-k="${b}-${i}" data-j="${j}">${x}</button>`).join('')}</div>`}${e&&a&&!ok?`<em class="erkl" lang="de">${erkl(q[3],q[4])}</em>`:''}</div>`)}).join('');
/* Zeilen zum Eintippen (Training 5) */
const tippzeilen=(ids,Q,ans,b)=>ids.map((n,i)=>{const q=Q[n],k=b+'-'+i,a=ans[k],ok=a===q[3],d=/^[,.!?]/.test(q[2])?'':' ';
  return ty(`<div class="zeile">${a?`<p class="tipp fest">${q[1]} <b class="ok">${q[3]}</b>${d}${q[2]}</p>${ok?'<p class="ok">✓</p>':`<p class="no">✗ ${esc(a)}</p><p class="erkl" lang="de">${erklV(q[3],q[4].slice(1))}</p>`}`:`<form data-f="${k}"><p class="tipp">${q[1]} <input aria-label="${q[4].slice(1)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="20">${d}${q[2]}</p><div class="pruef"><b>(${q[4].slice(1)})</b><button>Check</button></div></form>`}</div>`)}).join('');
const BEISPIEL={4:"<span>Every day, I <b>go</b> to school.</span><span>Yesterday, I <b>went</b> to the park.</span>",0:"<span>I <b>have to</b> go.</span><span>She <b>has to</b> go.</span>",1:"<span>I <b>don’t have to</b> go. (= muss nicht)</span><span>She <b>doesn’t have to</b> go.</span>",2:"<span>I <b>can</b> go.</span><span>I <b>must</b> go.</span><span>I <b>have to</b> go.</span>",3:"<span>I am happy <b>because</b> you are here.</span><span>It is late, <b>so</b> we <b>must</b> go.</span>"};
/* Karte füllen; dasselbe Bild bleibt stehen, damit nichts flackert */
let bildAlt=null;
const fuelle=(b,h)=>{const c=$('card'),neu=b.join(),alt=c.querySelector('.pics');if(!(alt&&neu&&neu===bildAlt))c.innerHTML=bilder(b,'../')+'<div class="in"></div>';bildAlt=neu;const i=document.createElement('div');i.className='in';i.innerHTML=ty(h);c.querySelector('.in').replaceWith(i)};
const vorladen=l=>addEventListener('load',()=>[...new Set(l)].filter(x=>BILD[x]).forEach(x=>{new Image().src=`../img/${x}.jpg`}));
const pkt=n=>n+(n===1?' point':' points');
/* Eingetipptes prüfen (test2.js, test3.js). q=[thema,deutsch,davor,danach,[richtige],hilfe] */
const rein=s=>String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
/* höchstens ein Tippfehler: Buchstabe zu viel, zu wenig, falsch oder zwei vertauscht */
const fast=(a,b)=>{if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);
  return x.slice(1)===y||x===y.slice(1)||x.slice(1)===y.slice(1)||x.length>1&&x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)};
/* 2 = richtig, 1 = richtig mit Tippfehler, 0 = falsch. Bei must zählt jede Form genau. */
const wert=(q,s)=>{const e=rein(s),r=q[4].map(rein);if(!e)return 0;if(r.includes(e))return 2;if(q[5])return r.some(x=>x.replace(/'/g,'')===e.replace(/'/g,''))?1:0;if(BW[e])return 0;return r.some(x=>x.length>4&&fast(e,x))?1:0};
const grund=(q,s)=>{const r=q[4][0],e=rein(s);if(q[5]&&!/^must/.test(r))return/^(much|many)$/.test(r)?erkl(r,'×'+(r==='much'?'many':'much')):/^can/.test(r)?'Nach can und can’t kommt die Grundform ohne „to“.':(/^has/.test(r)?'Bei he, she, it: has to':/^have/.test(r)?'Bei I, you, we, they: have to':/^doesn/.test(r)?'nicht müssen, bei he, she, it: doesn’t have to':'nicht müssen, bei I, you, we, they: don’t have to')+'. Danach kommt die Grundform.';
  if(q[5])return/ to /.test(' '+e+' ')?'Nach must kommt kein „to“.':r.includes('not')?'must not = nicht dürfen. Danach kommt die Grundform.':'must = müssen. Danach kommt die Grundform ohne „to“.';
  return(e==='also'?'also = auch. ':BW[e]?`${e} = ${BW[e]}. `:'')+`Hier passt: ${r.toLowerCase()} = ${BW[r.toLowerCase()]}`};
