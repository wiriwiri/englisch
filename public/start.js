/* Startseite: Name, Anmelden, Punktestand */
{
let neu=null,sicher=0;
const box=$('konto'),FEHLER={falsch:'Name oder Passwort stimmt nicht.',zuviel:'Zu viele Versuche. Bitte warte ein paar Minuten.',netz:'Keine Verbindung. Bitte später noch einmal.',aus:'Das geht gerade nicht. Bitte später noch einmal.'};
const sag=e=>{const m=box.querySelector('.msg');if(m)m.textContent=FEHLER[e&&e.fehler]||'Das hat nicht geklappt.'};
function zeig(){$('summe').textContent=Konto.summe;$('wer').textContent=Konto.name||'';
  document.querySelectorAll('[data-p]').forEach(e=>{const n=Konto.zaehle(e.dataset.p+'-');e.textContent=n?pkt(n):''});
  if(neu)return neuDa();if(Konto.name)return drin();if(Konto.server)return raus();
  box.innerHTML='<p class="small" style="margin:0">Deine Punkte werden auf diesem Gerät gespeichert.</p>'}
function raus(){box.innerHTML=`<h2>Punkte sammeln</h2><p>Hol dir einen Fantasienamen. Dann bleiben deine Punkte gespeichert, auf jedem Gerät.</p><div id="n"></div>
  <h3 style="margin:22px 0 10px">Ich habe schon einen Namen</h3><form id="f"><label>Name<input id="name" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Capybara_27"></label><label>Passwort<input id="pass" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="drei Wörter"></label><button class="wide" style="margin-top:0">Anmelden</button></form><p class="msg" role="alert"></p>
  <p class="small" style="margin:14px 0 0">Bitte frag zuerst deine Eltern. <a href="datenschutz/">Was wird gespeichert?</a></p>`;
  $('n').append(knopf('Neuer Name',async e=>{e.target.disabled=true;try{neu=await Konto.neu();zeig()}catch(x){e.target.disabled=false;sag(x)}},'go wide'));
  $('f').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{await Konto.anmelden($('name').value,$('pass').value);zeig();scrollTo(0,0)}catch(x){b.disabled=false;sag(x)}}}
function neuDa(){box.innerHTML=`<h2>Das bist du!</h2><div class="pw">Name<strong>${esc(neu.name)}</strong></div><div class="pw">Passwort<strong>${esc(neu.passwort)}</strong></div><p>Schreib dir beides auf oder mach ein Bildschirmfoto. Das Passwort wird nur jetzt angezeigt.</p>`;
  box.append(knopf('Ich habe es aufgeschrieben',()=>{neu=null;zeig();scrollTo(0,0)}))}
function drin(){box.innerHTML=`<p style="margin:0">Du bist angemeldet als <b>${esc(Konto.name)}</b>.</p><p class="msg" role="alert"></p>`;
  box.append(knopf('Abmelden',async e=>{e.target.disabled=true;if(await Konto.abmelden()){zeig()}else{e.target.disabled=false;sag({fehler:'netz'})}},'wide'));
  box.append(knopf(sicher?'Wirklich alles löschen? Das geht nicht mehr zurück.':'Name und Punkte löschen',async()=>{if(!sicher){sicher=1;drin();return}try{await Konto.loeschen();sicher=0;zeig()}catch(x){sag(x)}},'wide small'))}
zeig();Konto.bereit.then(zeig);
}
