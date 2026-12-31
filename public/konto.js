/* Name, Punkte und Lesestand. Zuerst am Gerät, und wenn das Punkteprogramm läuft und
   jemand angemeldet ist, zusätzlich am Server.
   daten = {punkte:{aufgabe:zahl}, seiten:{seite:{…,t:zeit}}}
   Zusammenführen: bei Punkten zählt die höhere Zahl, bei Seiten der neuere Stand. */
const Konto=(()=>{
  const KEY='wiri_englisch_v1',API=new URL('api/',document.currentScript.src).href;
  const leer=()=>({konto:null,daten:{punkte:{},seiten:{}}});
  let L=leer(),da=null,uhr=0,laeuft=null,offen=false;
  try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.daten&&o.daten.punkte&&o.daten.seiten)L=o}catch{}
  const merken=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch{}};
  const dazu=d=>{if(!d)return;for(const[k,v]of Object.entries(d.punkte||{}))if(!(L.daten.punkte[k]>=v))L.daten.punkte[k]=v;
    for(const[k,v]of Object.entries(d.seiten||{}))if(!L.daten.seiten[k]||(v.t||0)>(L.daten.seiten[k].t||0))L.daten.seiten[k]=v};
  async function ruf(weg,art='GET',inhalt,extra={}){
    const h={};if(inhalt)h['Content-Type']='application/json';if(L.konto)h.Authorization='Bearer '+L.konto.token;
    const c=new AbortController(),z=setTimeout(()=>c.abort(),6000);
    try{const r=await fetch(API+weg,{method:art,headers:h,body:inhalt?JSON.stringify(inhalt):undefined,signal:c.signal,cache:'no-store',...extra});
      if(!(r.headers.get('content-type')||'').includes('json'))throw{fehler:'aus'};
      const j=await r.json();if(!r.ok)throw{status:r.status,fehler:j.fehler||'fehler'};return j}
    catch(e){throw e&&e.fehler?e:{fehler:'netz'}}finally{clearTimeout(z)}}
  const abgemeldet=e=>{if(e.status===401){L.konto=null;merken()}};
  async function hoch(extra){if(!L.konto)return;if(laeuft){offen=true;return laeuft}
    laeuft=(async()=>{try{const wer=L.konto.token,j=await ruf('stand','PUT',{daten:L.daten},extra);if(L.konto&&L.konto.token===wer){dazu(j.daten);merken()}return true}catch(e){abgemeldet(e);return false}})();
    const ok=await laeuft;laeuft=null;if(offen){offen=false;return hoch()}return ok}
  const bald=()=>{merken();clearTimeout(uhr);uhr=setTimeout(()=>hoch(),1200)};
  addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&L.konto){clearTimeout(uhr);hoch({keepalive:JSON.stringify(L.daten).length<50000})}});
  const bereit=(async()=>{try{await ruf('ok');da=true}catch{da=false}
    if(da&&L.konto){try{dazu((await ruf('stand')).daten);merken();hoch()}catch(e){abgemeldet(e)}}})();
  return{
    bereit:Promise.race([bereit,new Promise(r=>setTimeout(r,2500))]),
    get server(){return da},get name(){return L.konto&&L.konto.name},
    get summe(){return Object.values(L.daten.punkte).reduce((a,b)=>a+b,0)},
    punkte(k,n){if(n>0&&!(L.daten.punkte[k]>=n)){L.daten.punkte[k]=n;bald()}},
    hat:k=>L.daten.punkte[k]||0,
    zaehle:vorn=>Object.entries(L.daten.punkte).reduce((a,[k,v])=>k.startsWith(vorn)?a+v:a,0),
    lies(s){const o=L.daten.seiten[s];return o?JSON.parse(JSON.stringify(o)):null},
    schreib(s,o){L.daten.seiten[s]={...JSON.parse(JSON.stringify(o)),t:Date.now()};bald()},
    async neu(){const j=await ruf('neu','POST',{});L.konto={name:j.name,token:j.token};merken();await hoch();return j},
    async anmelden(name,passwort){const j=await ruf('anmelden','POST',{name,passwort});L.konto={name:j.name,token:j.token};dazu(j.daten);merken();await hoch()},
    async abmelden(){clearTimeout(uhr);if(!await hoch())return false;try{await ruf('abmelden','POST',{})}catch{}L=leer();merken();return true},
    async loeschen(){await ruf('loeschen','POST',{});clearTimeout(uhr);L=leer();merken()},
    geraetLeeren(){L=leer();merken()}
  }})();
