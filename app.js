/* Lernplan der Klasse: Web-App. Supabase liefert Datenbank, Anmeldung und Dateispeicher. */
(() => {
'use strict';
const CFG = window.LERNPLAN_CONFIG || {};

/* ---------- Grundlagen ---------- */
const SUBJ={Mathe:'#7a9cf0',Deutsch:'#ef7f90',Englisch:'#efc86a',Biologie:'#6fcf97',Geschichte:'#e0a26c',Physik:'#a991ef',Chemie:'#6cc6d3',Erdkunde:'#b2cf6c','Französisch':'#ec8cc4',Latein:'#c9a07f',Informatik:'#a3b3cc',Kunst:'#ef9a6c',Allgemein:'#9aa0b8'};
const ABBR={Mathe:'M',Deutsch:'D',Englisch:'E',Biologie:'Bio',Geschichte:'G',Physik:'Ph',Chemie:'Ch',Erdkunde:'Ek','Französisch':'F',Latein:'L',Informatik:'Inf',Kunst:'Ku',Allgemein:'All'};
const KINDS={Klassenarbeit:'KA',Test:'Test',Vokabeltest:'Voka',Referat:'Ref',Abgabe:'Abg'};
const MON=['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];
const MONL=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
const WDL=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const col=s=>has(SUBJ,s)?SUBJ[s]:'#9aa0b8';
const ab=s=>has(ABBR,s)?ABBR[s]:String(s||'?').slice(0,3);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const pd=s=>{const p=String(s||'').slice(0,10).split('-').map(Number);return new Date(p[0]||1970,(p[1]||1)-1,p[2]||1)};
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const daysTo=s=>Math.round((pd(s)-today())/864e5);
const leftTxt=n=>n===0?'heute':n===1?'morgen':`in ${n} Tagen`;
const shortDate=s=>{const d=pd(s);return `${WD[d.getDay()]} ${d.getDate()}. ${MON[d.getMonth()]}`};
const longDate=s=>{const d=pd(s);return `${WDL[d.getDay()]}, ${d.getDate()}. ${MONL[d.getMonth()]}${d.getFullYear()!==today().getFullYear()?' '+d.getFullYear():''}`};
const dayOf=iso=>{const d=new Date(iso);return `${d.getDate()}. ${MON[d.getMonth()]} ${d.getFullYear()}`};
const isoWeek=x=>{const d=new Date(x.getFullYear(),x.getMonth(),x.getDate());d.setDate(d.getDate()+3-(d.getDay()+6)%7);const w=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-w)/864e5-3+(w.getDay()+6)%7)/7)};
const safeUrl=u=>/^https:\/\/\S+$/i.test(String(u||''))?String(u):'';
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const ytId=u=>{try{const x=new URL(u);let id=null;if(/(^|\.)youtube(-nocookie)?\.com$/.test(x.hostname)){if(x.pathname==='/watch')id=x.searchParams.get('v');else{const m=x.pathname.match(/^\/(embed|shorts|live)\/([\w-]+)/);if(m)id=m[2]}}else if(x.hostname==='youtu.be')id=x.pathname.slice(1).split('/')[0];return id&&/^[\w-]{6,20}$/.test(id)?id:null}catch(e){return null}};
const ago=iso=>{const t=Date.parse(iso);if(!t)return '';const m=Math.round((Date.now()-t)/6e4);if(m<1)return 'gerade eben';if(m<60)return `vor ${m} Min.`;const h=Math.round(m/60);if(h<24)return `vor ${h} Std.`;const d=Math.round(h/24);if(d===1)return 'gestern';if(d<7)return `vor ${d} Tagen`;const x=new Date(t);return `${x.getDate()}. ${MON[x.getMonth()]}`};
const fgOn=hex=>{const n=parseInt(hex.slice(1),16);const c=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]>.3?'#15172b':'#ffffff'};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const smooth=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
const mb=b=>(b/1048576).toFixed(1).replace('.',',')+' MB';
const MAX_FILE=50*1048576;
const EXT={'video/mp4':'mp4','video/webm':'webm','image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','application/pdf':'pdf'};
const MAX_HTML=500000;
const BY_END={mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',pdf:'application/pdf'};
const typeOf=f=>{if(has(EXT,f.type))return f.type;const e=(String(f.name).split('.').pop()||'').toLowerCase();return has(BY_END,e)?BY_END[e]:''};
const linkify=s=>String(s).split(/(https:\/\/[^\s"'<>]+)/g).map((part,i)=>{if(!(i%2))return esc(part);const m=part.match(/^(.*?)([.,;:!?)\]]*)$/);return `<a href="${esc(m[1])}" target="_blank" rel="noopener noreferrer">${esc(m[1])}</a>${esc(m[2])}`}).join('');
const paras=s=>String(s||'').trim().split(/\n\s*\n/).map(p=>`<p>${linkify(p).replace(/\n/g,'<br>')}</p>`).join('');

/* Anmeldung nur mit Benutzername: intern wird daraus eine Adresse auf der Domain des eigenen Supabase-Projekts.
   Es werden keine E-Mails verschickt ("Confirm email" ist aus, siehe ANLEITUNG.md). */
const MAIL_HOST=(()=>{try{return new URL(CFG.url).hostname}catch(e){return ''}})()||'nutzer.lernplan.app';
const validName=n=>/^[a-z0-9][a-z0-9._-]{1,18}[a-z0-9]$/i.test(n)&&!/[._-]{2}/.test(n);
const mailOf=n=>String(n).trim().toLowerCase()+'@'+MAIL_HOST;

const LOGO='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="5" width="28" height="25" rx="7" style="fill:var(--acc)"/><rect x="2" y="5" width="28" height="8" rx="4" fill="#0a0b12" opacity=".16"/><rect x="8.5" y="2" width="3.5" height="7" rx="1.75" fill="#0a0b12"/><rect x="20" y="2" width="3.5" height="7" rx="1.75" fill="#0a0b12"/><path d="M10 20.5l4.2 4.2L22.5 16" fill="none" stroke="#0a0b12" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const UP='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3 3 11h4.5v6h5v-6H17z" fill="currentColor"/></svg>';
const DOWN='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17 3 9h4.5V3h5v6H17z" fill="currentColor"/></svg>';

/* ---------- Datenzugriff (Supabase) ---------- */
function supaApi(){
  if(!CFG.url||!CFG.key||!window.supabase||!window.supabase.createClient)return null;
  const sb=window.supabase.createClient(CFG.url,CFG.key);
  const ok=r=>{if(r.error)throw r.error;return r.data};
  const B='material';
  return {
    session:async()=>ok(await sb.auth.getSession()).session,
    // Rückruf verzögert ausführen: Supabase-Aufrufe direkt im Auth-Rückruf können hängen bleiben.
    onAuth:cb=>{sb.auth.onAuthStateChange((ev,s)=>{setTimeout(()=>cb(ev,s),0)})},
    signUp:async(email,password,username)=>ok(await sb.auth.signUp({email,password,options:{data:{username}}})),
    signIn:async(email,password)=>ok(await sb.auth.signInWithPassword({email,password})),
    signOut:async()=>{await sb.auth.signOut()},
    me:async id=>ok(await sb.from('profiles').select('*').eq('id',id).maybeSingle()),
    all:async(t,order)=>ok(await sb.from(t).select('*').order(order||'created_at',{ascending:true})),
    insert:async(t,row)=>ok(await sb.from(t).insert(row).select().single()),
    update:async(t,id,patch)=>ok(await sb.from(t).update(patch).eq('id',id).select().single()),
    remove:async(t,id)=>{const d=ok(await sb.from(t).delete().eq('id',id).select('id'));if(!d||!d.length)throw new Error('permission denied')},
    setSetting:async(key,value)=>{ok(await sb.from('settings').upsert({key,value}))},
    upload:async(file,type)=>{const id=crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2);const path=id+'.'+EXT[type];ok(await sb.storage.from(B).upload(path,file,{contentType:type,upsert:false}));return path},
    removeFiles:async paths=>{if(paths.length)ok(await sb.storage.from(B).remove(paths))},
    urls:async paths=>{const d=ok(await sb.storage.from(B).createSignedUrls(paths,6*3600));return Object.fromEntries((d||[]).filter(x=>x.signedUrl&&!x.error).map(x=>[x.path,x.signedUrl]))},
    // KI läuft über die Supabase-Funktion "ki". Der OpenRouter-Schlüssel liegt nur dort, nie im Browser.
    updatePassword:async password=>{ok(await sb.auth.updateUser({password}))},
    ki:async body=>{const r=await sb.functions.invoke('ki',{body});if(r.error){let m='';try{const j=await r.error.context.json();m=j&&j.fehler}catch(e){}throw new Error(m||r.error.message)}return r.data}
  };
}
const api=window.LERNPLAN_API||supaApi();

/* ---------- Eigene Einstellungen: nur auf diesem Gerät gespeichert ---------- */
const ACCENTS={lime:['Limette','#b6d82c'],cyan:['Türkis','#2fbad8'],violett:['Violett','#8f80f2'],orange:['Orange','#ec9238'],pink:['Pink','#e4609c']};
const PREF0={acc:'lime',size:'normal',weeks:7,forum:true,past:true,motion:true};
const PK='lernplan-einstellungen';
let P=(()=>{try{return Object.assign({},PREF0,JSON.parse(localStorage.getItem(PK)||'{}'))}catch(e){return Object.assign({},PREF0)}})();
function applyPrefs(){
  if(!has(ACCENTS,P.acc))P.acc='lime';
  if(![5,7,10].includes(+P.weeks))P.weeks=7;
  const r=document.documentElement;
  r.style.setProperty('--acc',ACCENTS[P.acc][1]);
  r.classList.toggle('big',P.size==='gross');
  r.classList.toggle('calm',!P.motion);
}
function savePrefs(patch){P=Object.assign({},P,patch);try{localStorage.setItem(PK,JSON.stringify(P))}catch(e){}applyPrefs()}
applyPrefs();

/* ---------- Zustand ---------- */
const S={session:null,me:null,profiles:[],tests:[],materials:[],quizzes:[],results:[],posts:[],comments:[],votes:[],progress:[],settings:{},urls:{},loaded:false,loadedAt:0,
  filter:'Alle',fsort:'neu',newPost:false,replyTo:null,q:null,authTab:'login',busy:false,matKind:'video',renaming:null,ki:{},kiBusy:false};
const app=$('app');
const isAdmin=()=>!!(S.me&&S.me.approved&&S.me.role==='admin');
// Uploader: der Admin hat diesem Konto das Hochladen erlaubt. Eigene Inhalte darf es ändern und löschen.
const canUp=()=>isAdmin()||!!(S.me&&S.me.approved&&S.me.can_upload);
const mine=x=>isAdmin()||!!(x&&S.me&&x.created_by===S.me.id);
const roleOf=p=>p.role==='admin'?'Admin':p.can_upload?'Uploader':'Mitglied';
// Angezeigt wird der vom Admin gesetzte Name, sonst der Anmeldename.
const nameOf=p=>p?(String(p.display_name||'').trim()||p.username):'Ehemaliges Mitglied';
const uname=id=>nameOf(S.profiles.find(p=>p.id===id));
const on=s=>S.filter==='Alle'||s===S.filter;
const byDate=(a,b)=>String(a.date).localeCompare(String(b.date));
const byCreated=(a,b)=>String(a.created_at).localeCompare(String(b.created_at));
const upcoming=()=>{const t0=ymd(today());return S.tests.filter(t=>String(t.date)>=t0).sort(byDate)};
const matsOf=id=>S.materials.filter(m=>m.test_id===id).sort(byCreated);
const quizzesOf=id=>S.quizzes.filter(q=>q.test_id===id).sort(byCreated);
const testHref=id=>'#/test/'+encodeURIComponent(id);
const editHref=id=>'#/dashboard/test/'+encodeURIComponent(id);
const validQs=qz=>(qz&&Array.isArray(qz.questions)?qz.questions:[]).filter(q=>q&&q.q&&Array.isArray(q.a)&&q.a.length>1&&q.c>=0&&q.c<q.a.length);
const ix=s=>{const i=Object.keys(SUBJ).indexOf(s);return i<0?99:i};
const score=(k,id)=>S.votes.reduce((a,v)=>a+((k==='p'?v.post_id:v.comment_id)===id?v.value:0),0);
const myVote=(k,id)=>{const v=S.votes.find(v=>v.user_id===S.me.id&&(k==='p'?v.post_id:v.comment_id)===id);return v?v.value:0};
const ccount=pid=>S.comments.filter(c=>c.post_id===pid).length;
function matSummary(id){
  const m=matsOf(id),n=k=>m.filter(x=>x.kind===k).length,q=quizzesOf(id).length,out=[];
  const v=n('video'),b=n('bild'),t=n('text')+n('pdf'),qq=q+n('html');
  if(v)out.push(v+(v===1?' Video':' Videos'));
  if(b)out.push(b+(b===1?' Bild':' Bilder'));
  if(t)out.push(t+(t===1?' Notiz':' Notizen'));
  if(qq)out.push(qq===1?'Quiz':qq+' Quiz');
  return out;
}
/* Lernfortschritt: jedes Material zählt, wenn es abgehakt ist; jedes Quiz, sobald einmal 80 % richtig waren. */
const PASS=.8;
const myDone=id=>S.progress.find(x=>x.user_id===S.me.id&&x.material_id===id);
const passed=(qz,uid)=>S.results.some(x=>x.quiz_id===qz.id&&x.user_id===uid&&x.total>0&&x.score/x.total>=PASS);
function progOf(testId,uid){
  uid=uid||S.me.id;
  const mats=matsOf(testId),qs=quizzesOf(testId).filter(q=>validQs(q).length),total=mats.length+qs.length;
  const done=mats.filter(m=>S.progress.some(x=>x.user_id===uid&&x.material_id===m.id)).length+qs.filter(q=>passed(q,uid)).length;
  return {done,total,pct:total?Math.round(done/total*100):0};
}
const pmini=p=>`<span class="pmini" aria-hidden="true"><i style="width:${p.pct}%"></i></span>`;
function progHtml(testId){
  const p=progOf(testId);
  if(!p.total)return '';
  return `<div class="ph2"><b>Dein Lernfortschritt</b><span>${p.done} von ${p.total} erledigt · ${p.pct} %</span></div>
  <div class="track" role="progressbar" aria-label="Dein Lernfortschritt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}"><i style="width:${p.pct}%"></i></div>
  <p class="msg">${p.pct===100?'Alles erledigt. Du bist gut vorbereitet!':p.done?'Weiter so!':'Hak ab, was du gelernt hast.'}</p>`;
}
function paintProg(){const el=$('tprog');if(el)el.innerHTML=progHtml(el.dataset.test)}

let tt=0;
function toast(m){const t=$('toast');t.textContent=m;clearTimeout(tt);tt=setTimeout(()=>{t.textContent=''},4500)}
function errText(e){
  const m=String(e&&(e.message||e.error_description||e.msg)||e||'');
  if(/Invalid login credentials/i.test(m))return 'Benutzername oder Passwort stimmt nicht.';
  if(/already (been )?registered|already exists|Database error saving new user/i.test(m))return 'Diesen Benutzernamen gibt es schon. Nimm einen anderen.';
  if(/email_address_invalid|Email address .* is invalid|Unable to validate email/i.test(m))return 'Dieser Benutzername geht nicht. Erlaubt: a bis z, 0 bis 9, Punkt, Minus, Unterstrich.';
  if(/Signups not allowed/i.test(m))return 'Neue Konten sind in Supabase gerade ausgeschaltet. Admin: siehe ANLEITUNG.md, Schritt 3.';
  if(/Email not confirmed/i.test(m))return 'Dieses Konto ist noch nicht bestätigt. Admin: In Supabase „Confirm email“ ausschalten (ANLEITUNG.md, Schritt 3).';
  if(/same_password|should be different/i.test(m))return 'Das neue Passwort ist dasselbe wie das alte.';
  if(/reauthentication/i.test(m))return 'Melde dich bitte einmal ab und wieder an, dann klappt das Ändern.';
  if(/weak|at least 6|Password should/i.test(m))return 'Das Passwort ist zu kurz oder zu einfach (mindestens 6 Zeichen).';
  if(/rate limit|too many/i.test(m))return 'Zu viele Versuche. Warte kurz und versuch es dann nochmal.';
  if(/check constraint/i.test(m))return 'Das passt so nicht: Es ist zu lang oder hat ein falsches Format.';
  if(/row-level security|violates|permission denied|JSON object requested|0 rows/i.test(m))return 'Dafür fehlen dir die Rechte.';
  if(/maximum allowed size|too large|Payload/i.test(m))return 'Die Datei ist zu groß (höchstens 50 MB).';
  if(/mime/i.test(m))return 'Dieser Dateityp geht nicht.';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Keine Verbindung zum Server. Prüf dein Internet.';
  if(/Edge Function|FunctionsFetchError|FunctionsRelayError|non-2xx/i.test(m))return 'Die KI ist gerade nicht erreichbar. Versuch es später nochmal.';
  return m||'Das hat nicht geklappt.';
}

/* ---------- Bausteine ---------- */
function thumb(s){
  const c=col(s),f=fgOn(c),L='font-family="Bricolage Grotesque,sans-serif" font-weight="800" text-anchor="middle"';
  return `<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="90" fill="${c}"/><circle cx="150" cy="0" r="70" fill="${f}" opacity=".08"/><circle cx="56" cy="45" r="21" fill="${f}"/><path d="M50 34L68 45L50 56Z" fill="${c}"/><text x="118" y="56" ${L} font-size="30" fill="${f}">${esc(ab(s))}</text></svg>`;
}
const dotOf=s=>`<i style="background:${col(s)}"></i>`;
const subjOpts=sel=>Object.keys(SUBJ).map(s=>`<option${s===sel?' selected':''}>${s}</option>`).join('');
const kindOpts=sel=>Object.keys(KINDS).map(k=>`<option${k===sel?' selected':''}>${k}</option>`).join('');
function chips(list){
  const set=new Set();list.forEach(x=>{if(x.subject)set.add(String(x.subject))});
  const subs=[...set].sort((a,b)=>ix(a)-ix(b)||a.localeCompare(b));
  if(S.filter!=='Alle'&&!subs.includes(S.filter))S.filter='Alle';
  if(subs.length<2)return '';
  return `<div class="chips" aria-label="Nach Fach filtern">${['Alle',...subs].map(s=>`<button class="chip" type="button" data-act="filter" data-id="${esc(s)}" aria-pressed="${S.filter===s}">${s==='Alle'?'Alle Fächer':`<i class="dot" style="background:${col(s)}"></i>${esc(s)}`}</button>`).join('')}</div>`;
}

/* ---------- Seiten ohne Anmeldung ---------- */
function card(inner){return `<div class="center"><div class="card"><div class="brand" style="color:var(--ink)">${LOGO}<span>Lernplan</span></div>${inner}</div></div>`}
function renderSetup(){
  app.innerHTML=card(`<h2>Fast fertig</h2><p>Die Website ist noch nicht mit der Datenbank verbunden. Öffne die Datei <b>config.js</b> und trag dort die <b>Project URL</b> und den <b>Publishable key</b> deines Supabase-Projekts ein. Wie das geht, steht in <b>ANLEITUNG.md</b>.</p>
  ${CFG.url&&!window.supabase?'<p class="err">Die Supabase-Bibliothek konnte nicht geladen werden. Prüf deine Internetverbindung.</p>':''}`);
}
function renderAuth(msg){
  const reg=S.authTab==='reg';
  const mini=Array.from({length:15},(_,i)=>{const c={1:'Mathe',8:'Englisch',11:'Biologie',13:'Deutsch'}[i];return `<span${c?` style="background:${col(c)}"`:i===3?' style="background:var(--acc)"':''}></span>`}).join('');
  app.innerHTML=`<div class="auth">
  <section class="aside band"><span class="brand">${LOGO}<span>Lernplan</span></span>
    <h1>Lernen, <em>bevor</em> es ernst wird.</h1>
    <p>Alle Tests auf einen Blick, mit Material, Quiz und Forum.</p>
    <div class="mini" aria-hidden="true">${mini}</div>
  </section>
  <section class="abox"><div class="card">
    <div class="atabs"><button type="button" data-act="atab" data-id="login" aria-pressed="${!reg}">Anmelden</button><button type="button" data-act="atab" data-id="reg" aria-pressed="${reg}">Konto erstellen</button></div>
    ${reg?`<form id="fReg" class="g1" autocomplete="on">
      <label class="fld" for="rName">Benutzername<input id="rName" name="username" type="text" required minlength="3" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false"><span class="hint">3 bis 20 Zeichen: a bis z, 0 bis 9, Punkt, Minus, Unterstrich.</span></label>
      <label class="fld" for="rPw">Passwort<input id="rPw" type="password" required minlength="6" autocomplete="new-password"><span class="hint">Mindestens 6 Zeichen. Gut merken!</span></label>
      <label class="fld" for="rPw2">Passwort wiederholen<input id="rPw2" type="password" required minlength="6" autocomplete="new-password"></label>
      <p class="err" id="aErr" role="alert">${esc(msg||'')}</p>
      <button class="btn pri">Konto erstellen</button>
      </form>`
    :`<form id="fLogin" class="g1" autocomplete="on">
      <label class="fld" for="lName">Benutzername<input id="lName" name="username" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false"></label>
      <label class="fld" for="lPw">Passwort<input id="lPw" type="password" required autocomplete="current-password"></label>
      <p class="err" id="aErr" role="alert">${esc(msg||'')}</p>
      <button class="btn pri">Anmelden</button>
      </form>`}
  </div></section></div>`;
}
function renderPending(){
  app.innerHTML=card(`<h2>Fast geschafft, ${esc(nameOf(S.me))}!</h2><p>Dein Konto wartet auf Freischaltung durch den Admin.</p>
  <div class="row"><button class="btn pri" type="button" data-act="recheck">Nochmal prüfen</button><button class="btn" type="button" data-act="logout">Abmelden</button></div>`);
}
function renderNoProfile(){
  app.innerHTML=card(`<h2>Kein Zugang</h2><p>Dieses Konto gibt es nicht mehr. Frag den Admin.</p>
  <div class="row"><button class="btn" type="button" data-act="logout">Abmelden</button></div>`);
}

/* ---------- Rahmen und Navigation ---------- */
let lastView='';
function shell(view){
  const pend=isAdmin()?S.profiles.filter(p=>!p.approved).length:0;
  const nav=[['start','#/','Tests'],['forum','#/forum','Forum']];
  if(isAdmin())nav.push(['dashboard','#/dashboard','Dashboard']);
  else if(canUp())nav.push(['dashboard','#/dashboard','Hochladen']);
  const cur=view==='post'?'forum':view==='test'?'start':view;
  const fk='lernplan-forum-gesehen-'+S.me.id,now=new Date().toISOString();let seen='';
  try{seen=localStorage.getItem(fk)||'';if(!seen||cur==='forum'){localStorage.setItem(fk,now);seen=now}}catch(e){seen=now}
  const fnew=S.posts.concat(S.comments).filter(x=>x.author_id!==S.me.id&&String(x.created_at)>seen).length;
  const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  app.innerHTML=`<header class="top"><div class="tin"><a class="brand" href="#/">${LOGO}<span>Lernplan</span></a>
  <nav class="nav" aria-label="Bereiche">${nav.map(([k,h,l])=>`<a href="${h}"${cur===k?' aria-current="page"':''}>${l}${k==='dashboard'&&pend?`<span class="badge" title="Konten warten auf Freischaltung">${pend}</span>`:''}${k==='forum'&&fnew?`<span class="badge" title="Neu im Forum">${fnew>99?'99+':fnew}</span>`:''}</a>`).join('')}</nav>
  <div class="who"><b>${esc(nameOf(S.me))}</b><span class="role${isAdmin()?' adm':canUp()?' upl':''}">${roleOf(S.me)}</span><a class="btn sm ghost ico" href="#/einstellungen" aria-label="Einstellungen"${cur==='einstellungen'?' aria-current="page"':''}>${GEAR}<span class="lbl">Einstellungen</span></a><button class="btn sm ghost out" type="button" data-act="logout">Abmelden</button></div></div></header><main id="view"></main>`;
}
function route(){
  if(!S.loaded||!S.me||!S.me.approved)return;
  const parts=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch(e){return x}});
  const view=parts[0]||'start',arg=parts[1]||'',arg2=parts[2]||'',key=parts.join('/');
  const drafts={};let focus='';
  if(key===lastView){document.querySelectorAll('#view textarea,#view input[type=text]').forEach(el=>{if(el.id&&el.value)drafts[el.id]=el.value});if(document.activeElement&&document.activeElement.id)focus=document.activeElement.id}
  document.body.classList.remove('lock');shell(view);const v=$('view');
  if(view==='test')viewTest(v,arg);
  else if(view==='forum')viewForum(v);
  else if(view==='post')viewPost(v,arg);
  else if(view==='einstellungen')viewSettings(v);
  else if(view==='dashboard'&&canUp())viewDash(v,arg||'tests',arg2);
  else viewStart(v);
  for(const k in drafts){const el=$(k);if(el&&!el.value)el.value=drafts[k]}
  if(focus&&$(focus))$(focus).focus({preventScroll:true});
  if(key!==lastView){window.scrollTo(0,0);lastView=key}
}
addEventListener('hashchange',route);

/* ---------- Start: anstehende Tests ---------- */
function calHtml(){
  const t0=today(),start=new Date(t0);start.setDate(start.getDate()-(start.getDay()+6)%7);
  if(t0.getDay()===0||t0.getDay()===6)start.setDate(start.getDate()+7);
  const by={};S.tests.forEach(t=>{(by[String(t.date)]=by[String(t.date)]||[]).push(t)});
  let h='<div class="ch">KW</div>'+['Mo','Di','Mi','Do','Fr'].map(d=>`<div class="ch">${d}</div>`).join('');
  for(let w=0;w<P.weeks;w++){
    const mon=new Date(start);mon.setDate(start.getDate()+w*7);
    h+=`<div class="kw">${isoWeek(mon)}</div>`;
    for(let i=0;i<5;i++){
      const d=new Date(mon);d.setDate(mon.getDate()+i);
      const lab=(d.getDate()===1||(w===0&&i===0))?`${d.getDate()}. ${MON[d.getMonth()]}`:d.getDate();
      const list=by[ymd(d)]||[],ts=list.map(t=>{const c=col(t.subject);return `<span class="tc" style="background:${c};color:${fgOn(c)}"><b>${esc(ab(t.subject))}</b><span>${esc(has(KINDS,t.kind)?KINDS[t.kind]:'')}</span></span>`}).join('');
      const lbl=`${WDL[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`+(list.length?': '+list.map(t=>t.subject+' '+t.kind).join(', '):'');
      h+=`<div class="day${list.length?' has':''}${d<t0?' past':''}${+d===+t0?' today':''}" style="--i:${w*5+i}" role="button" tabindex="0" data-act="day" data-d="${ymd(d)}" aria-label="${esc(lbl)}"><span class="dn">${lab}</span>${ts}</div>`;
    }
  }
  const end=new Date(start);end.setDate(start.getDate()+(P.weeks-1)*7+4);
  return {html:h,range:`${start.getDate()}. ${MON[start.getMonth()]} bis ${end.getDate()}. ${MON[end.getMonth()]}`};
}
/* Klick auf einen Tag: in den Tag hineinzoomen, dort geht es zum Test. */
let calDone=false;
function zoomDay(cell){
  const plan=cell.closest('.plan'),cal=plan&&plan.querySelector('.cal');if(!cal||plan.querySelector('.dz'))return;
  const d=cell.dataset.d,dt=pd(d),n=daysTo(d),ts=S.tests.filter(t=>String(t.date)===d).sort((a,b)=>ix(a.subject)-ix(b.subject));
  const c=cell.getBoundingClientRect(),p=plan.getBoundingClientRect();
  const from=`inset(${c.top-p.top}px ${p.right-c.right}px ${p.bottom-c.bottom}px ${c.left-p.left}px round 8px)`;
  const card=(t,i)=>{const sum=matSummary(t.id),pr=progOf(t.id),tops=Array.isArray(t.topics)?t.topics:[];
    return `<a class="dzt" href="${testHref(t.id)}" style="--c:${col(t.subject)};--i:${i}"><span class="subj">${dotOf(t.subject)}${esc(t.subject)} · ${esc(t.kind)}</span><b>${esc(t.title)}</b>${tops.length?`<span class="dzm">${esc(tops.slice(0,4).join(', '))}</span>`:''}<span class="dzm">${sum.length?esc(sum.join(', ')):'noch kein Lernmaterial'}${pr.total?' · '+pr.pct+' %':''}</span><span class="go">Zum Test →</span></a>`};
  const z=document.createElement('div');z.className='dz';z.setAttribute('role','dialog');z.setAttribute('aria-label',WDL[dt.getDay()]+', '+dt.getDate()+'. '+MON[dt.getMonth()]);
  z.innerHTML=`<div class="dzh"><button class="btn sm ghost" type="button" data-act="dayback">← Zurück</button><div class="dzd"><b>${WDL[dt.getDay()]}, ${dt.getDate()}. ${MON[dt.getMonth()]}</b><span>${n>=0?leftTxt(n):'vorbei'}</span></div></div>
  <div class="dzl">${ts.length?ts.map(card).join(''):'<p class="empty">An diesem Tag steht nichts an.</p>'}</div>`;
  z.style.clipPath=from;z._from=from;z._cell=cell;
  cal.style.transformOrigin=`${c.left-cal.getBoundingClientRect().left+c.width/2}px ${c.top-cal.getBoundingClientRect().top+c.height/2}px`;
  plan.appendChild(z);void z.offsetWidth;
  z.classList.add('open');z.style.clipPath='inset(0px 0px 0px 0px round 16px)';cal.classList.add('zoomed');
  setTimeout(()=>{const b=z.querySelector('[data-act="dayback"]');if(b&&z.isConnected)b.focus({preventScroll:true})},50);
}
function unzoomDay(){
  const z=document.querySelector('.dz.open');if(!z)return;const cal=z.parentNode.querySelector('.cal');
  z.classList.remove('open');z.style.clipPath=z._from;if(cal)cal.classList.remove('zoomed');
  const cell=z._cell;setTimeout(()=>{z.remove();if(cell&&cell.isConnected)cell.focus({preventScroll:true})},P.motion?420:0);
}
function nextHtml(){
  const t=upcoming()[0];
  if(!t)return `<div class="cd"><b>0</b><span>Tests eingetragen</span></div><div class="nx"><h3>Gerade steht nichts an</h3><p>${canUp()?'Im Dashboard trägst du den nächsten Test ein.':'Sobald ein Test eingetragen ist, läuft hier der Countdown.'}</p>${canUp()?'<div class="row"><a class="btn hl" href="#/dashboard">Test eintragen</a></div>':''}</div>`;
  const n=daysTo(t.date),sum=matSummary(t.id),pr=progOf(t.id);
  return `<div class="cd"><b>${n===0?'Heute':n}</b><span>${n===0?'ist der nächste Test':n===1?'Tag bis zum nächsten Test':'Tage bis zum nächsten Test'}</span></div>
  <div class="nx"><p class="pill">${dotOf(t.subject)}${esc(t.subject)} · ${esc(t.kind)}</p><h3>${esc(t.title)}</h3><p>${longDate(t.date)}${sum.length?' · '+esc(sum.join(', ')):''}</p>
  ${pr.total?`<p class="ptxt">${pmini(pr)}Dein Fortschritt: ${pr.pct} %</p>`:''}
  <div class="row"><a class="btn hl" href="${testHref(t.id)}">Jetzt lernen</a></div></div>`;
}
function testRow(t){
  const n=daysTo(t.date),d=pd(t.date),tops=Array.isArray(t.topics)?t.topics:[],sum=matSummary(t.id),pr=progOf(t.id);
  return `<li class="test" id="t-${esc(t.id)}" style="--c:${col(t.subject)}">
  <div class="when"><b>${d.getDate()}</b><span>${MON[d.getMonth()]}${d.getFullYear()!==today().getFullYear()?' '+d.getFullYear():''}</span><span>${WDL[d.getDay()]}</span></div>
  <div class="what"><p class="subj">${dotOf(t.subject)}${esc(t.subject)} · ${esc(t.kind)}</p><h3><a href="${testHref(t.id)}">${esc(t.title)}</a></h3>
  ${tops.length?`<ul class="tops">${tops.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <p class="mcount">${sum.length?sum.map(x=>`<span>${esc(x)}</span>`).join(''):'<span>noch kein Lernmaterial</span>'}${pr.total?`<span class="pct" title="Dein Lernfortschritt">${pmini(pr)}${pr.pct} %</span>`:''}<b>Öffnen →</b></p></div>
  <p class="left${n>=0&&n<=3?' soon':''}">${n>=0?leftTxt(n):'vorbei'}</p></li>`;
}
function viewStart(v){
  const nm=String(S.settings.klasse||'').trim(),cal=calHtml(),t0=ymd(today()),anim=P.motion&&(!calDone||lastView!=='');calDone=true;
  const all=S.tests.slice().sort(byDate),ch=chips(all);
  const up=all.filter(t=>String(t.date)>=t0&&on(t.subject)),past=all.filter(t=>String(t.date)<t0&&on(t.subject)).reverse();
  const latest=S.posts.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,3);
  v.innerHTML=`<section class="hero band"><div class="hin">
    <div class="ttl"><p class="eyebrow">Hallo ${esc(nameOf(S.me))}!</p><h1>Lernplan ${nm?'der <em>'+esc(nm)+'</em>':'<em>unserer Klasse</em>'}</h1><p>${esc(String(S.settings.untertitel||'').trim()||'Klick auf einen Test zum Lernen.')}</p>${String(S.settings.hinweis||'').trim()?`<p class="notice"><b>Info</b><span>${linkify(String(S.settings.hinweis).trim())}</span></p>`:''}</div>
    <div class="plan" aria-label="Klausurplan der nächsten ${P.weeks} Wochen"><div class="ph"><h2>Klausurplan</h2><span>${cal.range}</span></div><div class="cal${anim?' anim':''}">${cal.html}</div></div>
    <div class="next">${nextHtml()}</div></div></section>
  <section class="band"><div class="wrap"><div class="sh"><div><h2>Anstehende Tests</h2><p>${up.length?`${up.length} ${up.length===1?'Test steht':'Tests stehen'} an`:''}</p></div>${isAdmin()?'<a class="btn" href="#/dashboard">Im Dashboard verwalten</a>':canUp()?'<a class="btn" href="#/dashboard">Inhalte hochladen</a>':''}</div>${ch}
    <ol class="tests">${up.length?up.map(testRow).join(''):`<li class="empty">${S.filter==='Alle'?(canUp()?'Noch kein Test eingetragen. Im Dashboard legst du den ersten an.':'Noch kein Test eingetragen.'):`In ${esc(S.filter)} steht gerade kein Test an.`}</li>`}</ol>
    ${P.past&&past.length?`<details><summary>Vergangene Tests (${past.length})</summary><ol class="tests">${past.map(testRow).join('')}</ol></details>`:''}</div></section>
  ${P.forum?`<section class="band"><div class="wrap"><div class="sh"><div><h2>Neu im Forum</h2></div><a class="btn" href="#/forum">Zum Forum</a></div>
    <div class="plist">${latest.length?latest.map(postCard).join(''):'<p class="empty">Noch keine Beiträge. Stell im Forum die erste Frage!</p>'}</div></div></section>`:''}`;
}

/* ---------- Einstellungen ---------- */
function viewSettings(v){
  const me=S.me;
  const seg=(k,list)=>`<div class="seg">${list.map(([val,l])=>`<button type="button" data-act="pref" data-k="${k}" data-v="${val}" aria-pressed="${String(P[k])===String(val)}">${l}</button>`).join('')}</div>`;
  const tgl=(k,l,h)=>`<label class="tgl"><span>${l}${h?`<small>${h}</small>`:''}</span><input type="checkbox" data-pref="${k}"${P[k]?' checked':''}></label>`;
  v.innerHTML=`<section class="band"><div class="wrap"><div class="sh"><div><h2>Einstellungen</h2></div></div>
  <div class="set-grid">
    <div class="card"><h3>Dein Konto</h3>
      <dl class="kv"><div><dt>Name</dt><dd>${esc(nameOf(me))}</dd></div><div><dt>Anmeldename</dt><dd>${esc(me.username)}</dd></div><div><dt>Rolle</dt><dd>${roleOf(me)}</dd></div><div><dt>Dabei seit</dt><dd>${dayOf(me.created_at)}</dd></div></dl>
      <p class="hint">Den Namen ändert der Admin.</p>
      <div class="row" style="margin-top:0"><button class="btn del" type="button" data-act="logout">Abmelden</button></div></div>
    <form id="fPw" class="card g1" autocomplete="off"><h3>Passwort ändern</h3>
      <input type="text" name="username" autocomplete="username" value="${esc(me.username)}" hidden>
      <label class="fld" for="pw1">Neues Passwort<input id="pw1" type="password" required minlength="6" autocomplete="new-password"><span class="hint">Mindestens 6 Zeichen.</span></label>
      <label class="fld" for="pw2">Neues Passwort wiederholen<input id="pw2" type="password" required minlength="6" autocomplete="new-password"></label>
      <p class="err" id="pwErr" role="alert"></p>
      <div class="row" style="margin-top:0"><button class="btn pri">Passwort speichern</button></div></form>
    <div class="card g1"><h3>Darstellung</h3><p class="hint">Gilt nur auf diesem Gerät.</p>
      <fieldset class="fs"><legend>Akzentfarbe</legend><div class="swatches">${Object.entries(ACCENTS).map(([k,[l,c]])=>`<button type="button" class="sw" data-act="pref" data-k="acc" data-v="${k}" aria-pressed="${P.acc===k}" style="--sw:${c}"><i></i>${l}</button>`).join('')}</div></fieldset>
      <fieldset class="fs"><legend>Schriftgröße</legend>${seg('size',[['normal','Normal'],['gross','Groß']])}</fieldset>
      <fieldset class="fs"><legend>Klausurplan</legend>${seg('weeks',[[5,'5 Wochen'],[7,'7 Wochen'],[10,'10 Wochen']])}</fieldset></div>
    <div class="card g1"><h3>Startseite</h3>
      <div>${tgl('past','Vergangene Tests zeigen')}${tgl('forum','„Neu im Forum“ zeigen')}${tgl('motion','Animationen')}</div>
      <div class="row" style="margin-top:0"><button class="btn sm" type="button" data-act="prefreset">Alles zurücksetzen</button></div></div>
    ${isAdmin()?`<div class="card g1"><h3>Klasse verwalten</h3><p class="hint">Klasse, Startseite und Konten im Dashboard.</p><div class="row" style="margin-top:0"><a class="btn" href="#/dashboard/klasse">Zu den Klassen-Einstellungen</a></div></div>`:''}
  </div></div></section>`;
}

/* ---------- Test-Seite: Lernmaterial und Quiz ---------- */
function videoBox(m,s){
  if(m.storage_path){const u=S.urls[m.storage_path];return u?`<div class="th"><video src="${esc(u)}" controls playsinline preload="metadata"></video></div>`:`<div class="th">${thumb(s)}<span class="dur">gerade nicht verfügbar</span></div>`}
  const yt=ytId(m.url||'');
  if(yt)return `<button class="th" type="button" data-act="play" data-id="${esc(m.id)}" aria-label="${esc((m.title||'Video')+' abspielen')}">${thumb(s)}</button>`;
  const u=safeUrl(m.url);return `<a class="th" ${u?`href="${esc(u)}" target="_blank" rel="noopener noreferrer"`:''} aria-label="${esc((m.title||'Video')+' öffnen')}">${thumb(s)}<span class="dur">${esc(host(u)||'Link')} öffnen</span></a>`;
}
const markLabel=(d,k)=>k==='html'?(d?'✓ Erledigt':'Als erledigt abhaken'):(d?'✓ Gelernt':'Als gelernt abhaken');
/* HTML-Quiz: läuft in einem abgeschotteten Rahmen (sandbox ohne allow-same-origin).
   Es kann deshalb weder die Anmeldung noch andere Daten der Seite lesen. Das angehängte Skript meldet nur die Höhe. */
const HQ_JS='<scr'+'ipt>(function(){var l=0;function s(){var d=document.documentElement,b=document.body,h=Math.max(d.scrollHeight,b?b.scrollHeight:0);if(Math.abs(h-l)>2){l=h;parent.postMessage({lpH:h},"*")}}addEventListener("load",s);setInterval(s,700)})()</scr'+'ipt>';
const hqDoc=b=>String(b||'')+HQ_JS;
function hqHtml(m){
  const id=esc(m.id);
  return `<div class="hq" id="hq-${id}"><div class="hqbar"><span>${esc(m.title||'HTML-Quiz')}</span><button class="btn sm" type="button" data-act="hqmax" data-id="${id}">Groß anzeigen</button></div><iframe class="hqf" sandbox="allow-scripts allow-forms allow-modals" srcdoc="${esc(hqDoc(m.body))}" title="${esc(m.title||'HTML-Quiz')}" loading="lazy" referrerpolicy="no-referrer"></iframe></div>`;
}
function matHtml(m,s){
  const title=m.title?`<h3>${esc(m.title)}</h3>`:'',d=!!myDone(m.id);
  let inner;
  if(m.kind==='text')inner=`<p class="kind">Notizen</p>${title}<div class="mtxt">${paras(m.body)}</div>`;
  else if(m.kind==='html')inner=`<p class="kind">HTML-Quiz</p>${hqHtml(m)}`;
  else if(m.kind==='pdf'){const u=m.storage_path?S.urls[m.storage_path]:'';
    inner=`<p class="kind">Notizen · PDF</p>${title}${m.body?`<div class="mtxt">${paras(m.body)}</div>`:''}${u?`<a class="pdf" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="pdfi" aria-hidden="true">PDF</span><span><b>${esc(m.title||'PDF-Datei')}</b><small>Tippen zum Öffnen</small></span><span class="pdfgo" aria-hidden="true">↗</span></a>`:'<p class="empty">Die PDF-Datei ist gerade nicht verfügbar.</p>'}`}
  else if(m.kind==='bild'){const u=m.storage_path?S.urls[m.storage_path]:'';
    inner=`<p class="kind">Bild</p>${title}${u?`<a class="mimg" href="${esc(u)}" target="_blank" rel="noopener" title="Groß öffnen"><img src="${esc(u)}" alt="${esc(m.title||'Bild zum Test')}" loading="lazy"></a>`:'<p class="empty">Das Bild ist gerade nicht verfügbar.</p>'}`}
  else{const src=m.storage_path?'':ytId(m.url||'')?' · YouTube':m.url?' · Link':'';
    inner=`<p class="kind">Video${src}</p>${title}${videoBox(m,s)}`}
  return `<article class="mat${d?' done':''}${m.kind==='html'?' hqm':''}">${inner}<button class="done-btn" type="button" data-act="mark" data-id="${esc(m.id)}" data-k="${esc(m.kind)}" aria-pressed="${d}">${markLabel(d,m.kind)}</button></article>`;
}
// Abhaken ohne die Seite neu aufzubauen, damit laufende Videos weiterspielen.
function paintMark(id){
  const d=!!myDone(id);
  document.querySelectorAll('[data-act="mark"]').forEach(b=>{if(b.dataset.id!==id)return;b.setAttribute('aria-pressed',String(d));b.textContent=markLabel(d,b.dataset.k);const a=b.closest('.mat');if(a)a.classList.toggle('done',d)});
  paintProg();
}
async function mark(id){
  if(S.busy)return;S.busy=true;
  const ex=myDone(id);let tmp=null;
  try{
    if(ex){S.progress=S.progress.filter(x=>x!==ex);paintMark(id);await api.remove('progress',ex.id)}
    else{tmp={id:'tmp',user_id:S.me.id,material_id:id};S.progress=S.progress.concat(tmp);paintMark(id);const r=await api.insert('progress',{material_id:id});S.progress=S.progress.map(x=>x===tmp?r:x)}
  }catch(e){S.progress=ex?S.progress.concat(ex):S.progress.filter(x=>x!==tmp);paintMark(id);toast(errText(e))}
  finally{S.busy=false}
}
function viewTest(v,id){
  const t=S.tests.find(x=>x.id===id);
  if(!t){v.innerHTML=`<section class="band"><div class="wrap narrow"><a class="back" href="#/">← Alle Tests</a><p class="empty">Diesen Test gibt es nicht mehr.</p></div></section>`;return}
  const n=daysTo(t.date),tops=Array.isArray(t.topics)?t.topics:[],all=matsOf(id),mats=all.filter(m=>m.kind!=='html'),hq=all.filter(m=>m.kind==='html'),qs=quizzesOf(id),sum=matSummary(id).filter(x=>!/Quiz/.test(x));
  if(S.q&&!qs.some(q=>q.id===S.q.id))S.q=null;
  if(!S.q&&qs.length)S.q=newRun(qs[0]);
  v.innerHTML=`<section class="thero band" style="--c:${col(t.subject)}"><div class="wrap narrow">
    <a class="back" href="#/">← Alle Tests</a>
    <p class="pill">${dotOf(t.subject)}${esc(t.subject)} · ${esc(t.kind)}</p>
    <h1>${esc(t.title)}</h1>
    <p class="tmeta"><span>${longDate(t.date)}</span><span class="left${n>=0&&n<=3?' soon':''}">${n>=0?leftTxt(n):'vorbei'}</span></p>
    ${tops.length?`<h2 class="sr">Was drankommt</h2><ul class="tops">${tops.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
    <div class="prog" id="tprog" data-test="${esc(id)}" aria-live="polite">${progHtml(id)}</div>
    <div class="row">${qs.length||hq.length?'<button class="btn hl" type="button" data-act="toquiz">Zum Quiz</button>':''}<button class="btn ghost" type="button" data-act="toki">KI fragen</button>${canUp()?`<a class="btn ghost" href="${editHref(id)}">${isAdmin()?'Inhalte bearbeiten':'Inhalte hinzufügen'}</a>`:''}</div>
  </div></section>
  <section class="band"><div class="wrap narrow"><div class="sh"><div><h2>Lernmaterial</h2><p>${sum.length?esc(sum.join(', ')):''}</p></div></div>
    <div class="mats">${mats.length?mats.map(m=>matHtml(m,t.subject)).join(''):`<p class="empty">${canUp()?'Noch kein Material. Über „Inhalte bearbeiten“ fügst du Videos, Bilder oder Notizen hinzu.':'Für diesen Test gibt es noch kein Lernmaterial.'}</p>`}</div></div></section>
  <section class="band" id="ki"><div class="wrap narrow"><div class="sh"><div><h2>KI-Lernhelfer</h2><p>Fragen zum Stoff stellen.</p></div></div>
    <div class="card kibox"><div class="kilog" id="kilog" aria-live="polite">${kiLog(id)}</div>
    <div class="chips" aria-label="Vorschläge">${KI_SUG.map(s=>`<button class="chip" type="button" data-act="kisug" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <form id="fKi" class="kiform" data-test="${esc(id)}" autocomplete="off"><label class="sr" for="kiFrage">Deine Frage an die KI</label><textarea id="kiFrage" rows="2" maxlength="1000" required placeholder="Deine Frage, z. B.: Wie erkenne ich …?"></textarea><button class="btn pri">Fragen</button></form>
    <p class="hint">Kann sich irren. Keine persönlichen Daten. 10 Fragen pro Tag.</p></div></div></section>
  <section class="band" id="quiz"><div class="wrap narrow"><div class="sh"><div><h2>Quiz</h2><p>${qs.length?'Zählt ab 80 % richtig.':''}</p></div></div>
    ${hq.length?`<div class="mats">${hq.map(m=>matHtml(m,t.subject)).join('')}</div>`:''}
    ${qs.length>1?'<div class="chips" id="qsel" aria-label="Quiz auswählen"></div>':''}
    ${qs.length?'<div class="player" id="player" aria-live="polite"></div>':hq.length?'':`<p class="empty">${canUp()?'Noch kein Quiz. Über „Inhalte bearbeiten“ lädst du ein HTML-Quiz hoch.':'Für diesen Test gibt es noch kein Quiz.'}</p>`}
  </div></section>`;
  renderQuizSel();renderPlayer();
}

/* ---------- Quiz ---------- */
const best=id=>{const r=S.results.filter(x=>x.quiz_id===id&&x.user_id===S.me.id);return r.length?r.reduce((a,b)=>b.score>a.score?b:a):null};
function newRun(qz){return {id:qz.id,i:0,picked:-1,score:0,wrong:[],done:false,perm:validQs(qz).map(q=>shuffle(q.a.map((_,k)=>k)))}}
function startQuiz(id){const qz=S.quizzes.find(x=>x.id===id);if(qz)S.q=newRun(qz)}
function renderQuizSel(){
  const el=$('qsel');if(!el||!S.q)return;
  const cur=S.quizzes.find(x=>x.id===S.q.id),qs=cur?quizzesOf(cur.test_id):[];
  el.innerHTML=qs.map(q=>`<button class="chip" type="button" data-act="quiz" data-id="${esc(q.id)}" aria-pressed="${q.id===S.q.id}">${passed(q,S.me.id)?'✓ ':''}${esc(q.title)}</button>`).join('');
}
function renderPlayer(){
  const el=$('player');if(!el)return;
  const Q=S.q,qz=Q&&S.quizzes.find(x=>x.id===Q.id);
  if(!qz){el.innerHTML='<p class="empty">Wähle ein Quiz aus.</p>';return}
  const qs=validQs(qz),n=qs.length,b=best(qz.id);
  const head=`<div class="qh"><p class="subj">${esc(qz.title)}${b?` · dein Bestwert: ${esc(b.score)} von ${esc(b.total)}`:''}</p>${Q.done||!n?'':`<p class="qn">Frage ${Math.min(Q.i+1,n)} von ${n}</p>`}</div>`;
  if(!n){el.innerHTML=head+'<p class="empty">Dieses Quiz hat noch keine Fragen.</p>';return}
  if(Q.done||Q.i>=n){
    const r=Q.score/n,others=quizzesOf(qz.test_id),nx=others[(others.findIndex(x=>x.id===qz.id)+1)%others.length];
    const msg=r>=.8?'Stark! Du bist gut vorbereitet.':r>=.5?'Solide. Schau dir die falschen Fragen nochmal an.':'Da geht noch was. Das Lernmaterial oben hilft dir weiter.';
    el.innerHTML=head+`<div class="score"><b>${Q.score}</b><span>von ${n} richtig</span></div><div class="track"><i style="width:${Math.round(r*100)}%"></i></div><p class="msg">${msg}</p>
    ${Q.wrong.length?`<h4>Nochmal ansehen</h4><ul class="wrong">${Q.wrong.filter(i=>qs[i]).map(i=>`<li>${esc(qs[i].q)}<br>Richtig: <b>${esc(qs[i].a[qs[i].c])}</b></li>`).join('')}</ul>`:''}
    <div class="row"><button class="btn pri" type="button" data-act="again">Nochmal spielen</button>${nx&&nx.id!==qz.id?`<button class="btn" type="button" data-act="quiz" data-id="${esc(nx.id)}">Weiter: ${esc(nx.title)}</button>`:''}</div>`;
    return;
  }
  const q=qs[Q.i],perm=Q.perm[Q.i]&&Q.perm[Q.i].length===q.a.length?Q.perm[Q.i]:q.a.map((_,k)=>k),pk=Q.picked,okSlot=perm.indexOf(q.c);
  el.innerHTML=head+`<div class="track"><i style="width:${Math.round((Q.i+(pk>=0?1:0))/n*100)}%"></i></div><h3 class="qq">${esc(q.q)}</h3>
  <div class="opts">${perm.map((o,k)=>`<button class="opt${pk<0?'':k===okSlot?' ok':k===pk?' no':''}" type="button" data-act="pick" data-id="${k}"${pk>=0?' disabled':''}><b>${'ABCDEFGH'[k]||k+1}</b><span>${esc(q.a[o])}</span></button>`).join('')}</div>
  ${pk>=0?`<div class="fb"><p>${pk===okSlot?'<b class="g">Richtig!</b>':`<b class="x">Leider falsch.</b> Richtig ist: ${esc(q.a[q.c])}`}</p>${q.x?`<p>${esc(q.x)}</p>`:''}</div><div class="row"><button class="btn pri" type="button" data-act="next" id="nextBtn">${Q.i+1<n?'Nächste Frage':'Ergebnis anzeigen'}</button></div>`:''}`;
}
function pick(k){
  const Q=S.q;if(!Q||Q.picked>=0||Q.done)return;
  const q=validQs(S.quizzes.find(x=>x.id===Q.id))[Q.i];if(!q)return;
  const perm=Q.perm[Q.i]&&Q.perm[Q.i].length===q.a.length?Q.perm[Q.i]:q.a.map((_,i)=>i);
  Q.picked=k;if(perm[k]===q.c)Q.score++;else Q.wrong.push(Q.i);
  renderPlayer();const b=$('nextBtn');if(b)b.focus({preventScroll:true});
}
async function nextQ(){
  const Q=S.q,qz=S.quizzes.find(x=>x.id===Q.id),n=validQs(qz).length;
  Q.i++;Q.picked=-1;if(Q.i>=n)Q.done=true;
  renderPlayer();
  if(Q.done){try{const was=passed(qz,S.me.id),r=await api.insert('quiz_results',{quiz_id:qz.id,score:Q.score,total:n});S.results.push(r);renderPlayer();renderQuizSel();paintProg();if(!was&&passed(qz,S.me.id))toast('Quiz geschafft! Das zählt jetzt für deinen Lernfortschritt.')}catch(e){toast('Dein Ergebnis konnte nicht gespeichert werden.')}}
}

/* ---------- KI-Lernhelfer ---------- */
const KI_SUG=['Erklär mir das Thema einfach','Gib mir 3 Übungsaufgaben mit Lösung','Was muss ich mir für den Test merken?'];
// Antwort der KI sicher anzeigen: erst alles escapen, dann nur **fett** und Überschriften-Zeichen umwandeln.
const fmtAi=s=>paras(s).replace(/\*\*([^*<]+)\*\*/g,'<b>$1</b>').replace(/(^|<p>|<br>)#{1,4}\s*/g,'$1');
function kiLog(id){
  const log=S.ki[id]||[];
  const items=log.map(m=>m.role==='user'?`<div class="kim me"><p>${esc(m.content)}</p></div>`:`<div class="kim ai">${fmtAi(m.content)}</div>`).join('');
  return (items||'<p class="hint">Wähl einen Vorschlag oder schreib deine Frage.</p>')+(S.kiBusy===id?'<div class="kim ai wait"><p>KI denkt nach …</p></div>':'');
}
function paintKi(id){const el=$('kilog');if(el){el.innerHTML=kiLog(id);el.scrollTop=el.scrollHeight}}
// Antwort aus dem KI-Quiz in das Format des Quiz-Formulars bringen (Code-Blöcke und Nummern weg).
const cleanQuiz=s=>String(s||'').replace(/```[a-z]*\n?/gi,'').split('\n').map(l=>{const x=l.trim();return /^[+\->]/.test(x)?x:x.replace(/^(\d+[.)]|Frage\s*\d+\s*[:.)]?)\s*/i,'')}).join('\n');
async function kiQuiz(id,b){
  if(S.kiBusy)return;S.kiBusy='quiz';const o=b.textContent;b.disabled=true;b.textContent='KI denkt nach …';
  try{
    const r=await api.ki({art:'quiz',test_id:id,anzahl:5}),qs=parseQ(cleanQuiz(r&&r.text));
    if(!qs.length){toast('Die KI hat kein brauchbares Quiz geliefert. Versuch es nochmal.');return}
    const ta=$('qText'),tt=$('qTitle'),t=S.tests.find(x=>x.id===id),ser=serQ(qs);
    if(ta)ta.value=ta.value.trim()?ta.value.trim()+'\n\n'+ser:ser;
    if(tt&&!tt.value.trim()&&t)tt.value=('KI-Quiz: '+t.title).slice(0,100);
    toast(`${qs.length} ${qs.length===1?'Frage':'Fragen'} eingefügt. Bitte prüfen und dann „Quiz speichern“.`);
  }catch(e){toast(errText(e))}
  finally{S.kiBusy=false;if(b.isConnected){b.disabled=false;b.textContent=o}}
}

/* ---------- Forum ---------- */
function voteBox(k,id,cls){
  const s=score(k,id),m=myVote(k,id),d=esc(id);
  return `<div class="${cls}${m>0?' up':m<0?' down':''}"><button class="vb-up" type="button" data-act="vote" data-k="${k}" data-id="${d}" data-v="1" aria-pressed="${m>0}" aria-label="Hilfreich">${UP}</button><b>${s}</b><button class="vb-down" type="button" data-act="vote" data-k="${k}" data-id="${d}" data-v="-1" aria-pressed="${m<0}" aria-label="Nicht hilfreich">${DOWN}</button>`;
}
function postCard(p){
  const n=ccount(p.id);
  return `<article class="pc">${voteBox('p',p.id,'vote')}</div><a class="pb" href="#/post/${esc(p.id)}"><p class="subj">${dotOf(p.subject)}${esc(p.subject)} · ${esc(uname(p.author_id))} · ${ago(p.created_at)}</p><h3>${esc(p.title)}</h3><p class="ex">${esc(p.body)}</p><p class="meta">${n} ${n===1?'Kommentar':'Kommentare'}</p></a></article>`;
}
function viewForum(v){
  const last=p=>S.comments.filter(c=>c.post_id===p.id).reduce((a,c)=>String(c.created_at)>a?String(c.created_at):a,String(p.created_at));
  const ch=chips(S.posts),ps=S.posts.filter(p=>on(p.subject));
  if(S.fsort==='top')ps.sort((a,b)=>score('p',b.id)-score('p',a.id)||String(b.created_at).localeCompare(String(a.created_at)));
  else if(S.fsort==='aktiv')ps.sort((a,b)=>last(b).localeCompare(last(a)));
  else ps.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  v.innerHTML=`<section class="band"><div class="wrap narrow"><div class="sh"><div><h2>Forum</h2></div><button class="btn pri" type="button" data-act="newpost">${S.newPost?'Schließen':'Neuer Beitrag'}</button></div>
  ${S.newPost?`<form id="fPost" class="card g1" style="margin-bottom:22px"><h3>Neuer Beitrag</h3><div class="g2"><label class="fld" for="pSubj">Fach<select id="pSubj">${subjOpts(S.filter!=='Alle'?S.filter:'Allgemein')}</select></label></div>
    <label class="fld" for="pTitle">Überschrift<input id="pTitle" type="text" maxlength="150" required placeholder="Worum geht es?"></label>
    <label class="fld" for="pBody">Text<textarea id="pBody" rows="5" maxlength="5000" required placeholder="Beschreib deine Frage so genau wie möglich."></textarea></label>
    <div class="row" style="margin-top:0"><button class="btn pri">Posten</button></div></form>`:''}
  <div class="frow">${ch}<div class="seg" role="group" aria-label="Sortieren">${[['neu','Neu'],['top','Top'],['aktiv','Aktiv']].map(([k,l])=>`<button type="button" data-act="fsort" data-id="${k}" aria-pressed="${S.fsort===k}">${l}</button>`).join('')}</div></div>
  <div class="plist">${ps.length?ps.map(postCard).join(''):`<p class="empty">Noch keine Beiträge${S.filter!=='Alle'?' in '+esc(S.filter):''}. Stell die erste Frage!</p>`}</div></div></section>`;
  if(S.newPost&&$('pTitle')&&!document.activeElement.closest('#fPost'))$('pTitle').focus({preventScroll:true});
}
function viewPost(v,id){
  const p=S.posts.find(x=>x.id===id);
  if(!p){v.innerHTML=`<section class="band"><div class="wrap narrow"><a class="back" href="#/forum">← Zurück zum Forum</a><p class="empty">Diesen Beitrag gibt es nicht mehr.</p></div></section>`;return}
  const cs=S.comments.filter(c=>c.post_id===id),kids={};
  cs.forEach(c=>{const k=c.parent_id||'root';(kids[k]=kids[k]||[]).push(c)});
  const sortC=a=>a.sort((x,y)=>score('c',y.id)-score('c',x.id)||String(x.created_at).localeCompare(String(y.created_at)));
  const node=(c,d)=>{const ch=sortC(kids[c.id]||[]),cid=esc(c.id),del=c.author_id===S.me.id||isAdmin();
    return `<div class="cm" id="c-${cid}"><p class="meta"><b>${esc(uname(c.author_id))}</b> · ${ago(c.created_at)}</p><p class="body">${esc(c.body)}</p>
    ${voteBox('c',c.id,'cact')}<button class="lnk" type="button" data-act="reply" data-id="${cid}">Antworten</button>${del?`<button class="lnk del" type="button" data-act="del" data-t="comments" data-id="${cid}">Löschen</button>`:''}</div>
    ${S.replyTo===c.id?`<form class="cform" data-post="${esc(p.id)}" data-parent="${cid}"><label class="sr" for="r-${cid}">Antwort an ${esc(uname(c.author_id))}</label><textarea id="r-${cid}" rows="2" maxlength="3000" required placeholder="Deine Antwort …"></textarea><div class="row"><button class="btn pri sm">Antworten</button><button class="btn sm" type="button" data-act="reply" data-id="">Abbrechen</button></div></form>`:''}
    ${ch.length?`<div class="${d<5?'kids':''}">${ch.map(x=>node(x,d+1)).join('')}</div>`:''}</div>`};
  const canDel=p.author_id===S.me.id||isAdmin();
  v.innerHTML=`<section class="band"><div class="wrap narrow"><a class="back" href="#/forum">← Zurück zum Forum</a>
  <article class="pc big">${voteBox('p',p.id,'vote')}</div><div class="pb"><p class="subj">${dotOf(p.subject)}${esc(p.subject)} · ${esc(uname(p.author_id))} · ${ago(p.created_at)}</p><h1>${esc(p.title)}</h1><p class="body">${esc(p.body)}</p>
  ${canDel?`<div class="row"><button class="btn sm del" type="button" data-act="del" data-t="posts" data-id="${esc(p.id)}">Beitrag löschen</button></div>`:''}</div></article>
  <form class="cform" data-post="${esc(p.id)}" data-parent=""><label class="sr" for="c-root">Kommentar schreiben</label><textarea id="c-root" rows="3" maxlength="3000" required placeholder="Weißt du die Antwort? Schreib einen Kommentar …"></textarea><div class="row"><button class="btn pri">Kommentieren</button></div></form>
  <h3>${cs.length} ${cs.length===1?'Kommentar':'Kommentare'}</h3>
  <div class="thread">${sortC(kids.root||[]).map(c=>node(c,0)).join('')}</div></div></section>`;
  if(S.replyTo&&$('r-'+S.replyTo))$('r-'+S.replyTo).focus({preventScroll:true});
}
async function vote(k,id,val){
  if(S.busy)return;S.busy=true;
  const field=k==='p'?'post_id':'comment_id',before=S.votes.slice(),ex=S.votes.find(x=>x.user_id===S.me.id&&x[field]===id);
  try{
    if(ex&&ex.value===val){S.votes=S.votes.filter(x=>x!==ex);route();await api.remove('votes',ex.id)}
    else if(ex){S.votes=S.votes.map(x=>x===ex?Object.assign({},x,{value:val}):x);route();await api.update('votes',ex.id,{value:val})}
    else{const tmp={id:'tmp',user_id:S.me.id,[field]:id,value:val};S.votes=S.votes.concat(tmp);route();const r=await api.insert('votes',{[field]:id,value:val});S.votes=S.votes.map(x=>x===tmp?r:x)}
  }catch(e){S.votes=before;route();toast(errText(e))}
  finally{S.busy=false}
}

/* ---------- Dashboard (Admins; Uploader sehen nur die Tests) ---------- */
function viewDash(v,tab,arg){
  const adm=isAdmin(),pend=adm?S.profiles.filter(p=>!p.approved).length:0;
  if(!adm&&tab!=='test')tab='tests';
  const tabs=[['tests','Tests'],['konten','Konten'],['klasse','Klasse']];
  const cur=tab==='test'?'tests':tab;
  const body=tab==='test'?dashTest(arg):tab==='konten'?dashKonten():tab==='klasse'?dashKlasse():dashTests();
  v.innerHTML=`<section class="band"><div class="wrap"><div class="sh"><div><h2>${adm?'Dashboard':'Hochladen'}</h2><p>${adm?'Tests, Material und Konten verwalten.':'Tests und Material hochladen.'}</p></div></div>
  ${adm?`<nav class="tabs" aria-label="Dashboard-Bereiche">${tabs.map(([k,l])=>`<a href="#/dashboard/${k}"${cur===k?' aria-current="page"':''}>${l}${k==='konten'&&pend?`<span class="badge">${pend}</span>`:''}</a>`).join('')}</nav>`:''}${body}</div></section>`;
}
function testForm(t){
  return `<form id="fTest" class="card g1" autocomplete="off" data-id="${t?esc(t.id):''}"><h3>${t?'Test ändern':'Neuer Test'}</h3>
  <div class="g2"><label class="fld" for="tSubj">Fach<select id="tSubj">${subjOpts(t?t.subject:'Mathe')}</select></label><label class="fld" for="tKind">Art<select id="tKind">${kindOpts(t?t.kind:'Klassenarbeit')}</select></label></div>
  <label class="fld" for="tDate">Datum<input id="tDate" type="date" required value="${t?esc(String(t.date).slice(0,10)):''}"></label>
  <label class="fld" for="tTitle">Thema<input id="tTitle" type="text" maxlength="100" required value="${t?esc(t.title):''}" placeholder="z. B. Quadratische Funktionen"></label>
  <label class="fld" for="tTopics">Was drankommt <span class="hint">eine Zeile pro Punkt</span><textarea id="tTopics" rows="4">${t?esc((t.topics||[]).join('\n')):''}</textarea></label>
  <div class="row" style="margin-top:0"><button class="btn pri">${t?'Änderungen speichern':'Test anlegen'}</button></div></form>`;
}
function dashTests(){
  const t0=ymd(today()),all=S.tests.slice().sort(byDate),up=all.filter(t=>String(t.date)>=t0),past=all.filter(t=>String(t.date)<t0).reverse();
  const li=t=>{const sum=matSummary(t.id);return `<li><div class="info"><b>${esc(t.subject)}: ${esc(t.title)}</b><span>${shortDate(t.date)} · ${esc(t.kind)} · ${sum.length?esc(sum.join(', ')):'noch kein Inhalt'}</span></div><div class="acts"><a class="btn sm pri" href="${editHref(t.id)}">Inhalte</a>${mine(t)?`<button class="btn sm del" type="button" data-act="del" data-t="tests" data-id="${esc(t.id)}">Löschen</button>`:''}</div></li>`};
  return `<div class="adm-grid">${testForm(null)}<div><h3>Anstehende Tests (${up.length})</h3><ul class="alist" style="margin-top:12px">${up.length?up.map(li).join(''):'<li class="empty">Noch kein anstehender Test. Trag links den ersten ein.</li>'}</ul>
  ${past.length?`<details style="margin-top:18px"><summary>Vergangene Tests (${past.length})</summary><ul class="alist">${past.map(li).join('')}</ul></details>`:''}</div></div>`;
}
function dashTest(id){
  const t=S.tests.find(x=>x.id===id);
  if(!t)return '<p class="empty">Diesen Test gibt es nicht mehr. <a href="#/dashboard/tests">Zur Übersicht</a></p>';
  const mats=matsOf(id),qs=quizzesOf(id),k=S.matKind;
  const fields=k==='video'?`
      <label class="fld" for="mTitle">Titel<input id="mTitle" type="text" maxlength="120" required></label>
      <label class="fld" for="mFile">Video hochladen <span class="hint">MP4 oder WebM, höchstens 50 MB</span><input id="mFile" type="file" accept="video/mp4,video/webm"></label>
      <label class="fld" for="mUrl">oder Link <span class="hint">z. B. YouTube, beginnt mit https://. Gut für lange Videos.</span><input id="mUrl" type="url" placeholder="https://www.youtube.com/watch?v=…"></label>`
    :k==='bild'?`
      <label class="fld" for="mTitle">Titel <span class="hint">optional</span><input id="mTitle" type="text" maxlength="120"></label>
      <label class="fld" for="mFile">Bild hochladen <span class="hint">JPG, PNG, WebP oder GIF, höchstens 50 MB</span><input id="mFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required></label>`
    :k==='html'?`
      <label class="fld" for="mTitle">Titel<input id="mTitle" type="text" maxlength="120" placeholder="z. B. Quiz ${esc(t.title)}"></label>
      <label class="fld" for="mFile">HTML-Datei hochladen <span class="hint">.html, höchstens 500 KB</span><input id="mFile" type="file" accept=".html,.htm,text/html"></label>
      <label class="fld" for="mBody">oder HTML-Code einfügen<textarea id="mBody" rows="7" maxlength="${MAX_HTML}" spellcheck="false" placeholder="<!DOCTYPE html>…"></textarea></label>
      <p class="hint">Läuft abgeschottet, ohne Zugriff auf Konten.</p>`
    :`
      <label class="fld" for="mTitle">Titel<input id="mTitle" type="text" maxlength="120" required></label>
      <label class="fld" for="mBody">Notizen schreiben <span class="hint">Leerzeile = neuer Absatz.</span><textarea id="mBody" rows="8" maxlength="20000"></textarea></label>
      <label class="fld" for="mFile">oder PDF hochladen <span class="hint">höchstens 50 MB. Der Text oben wird dann zur Beschreibung.</span><input id="mFile" type="file" accept="application/pdf,.pdf"></label>`;
  const mdesc=m=>m.kind==='text'?String(m.body||'').slice(0,70)+(String(m.body||'').length>70?' …':''):m.kind==='bild'?'Bild':m.kind==='pdf'?'PDF-Datei':m.kind==='html'?`HTML · ${Math.max(1,Math.round(String(m.body||'').length/1024))} KB`:m.storage_path?'Hochgeladenes Video':ytId(m.url||'')?'YouTube':host(m.url||'')||'Link';
  const KL={video:'Video',bild:'Bild',text:'Notizen',pdf:'PDF',html:'HTML-Quiz'};
  const by=x=>x.created_by&&x.created_by!==S.me.id?` · von ${esc(uname(x.created_by))}`:'';
  return `<div class="dhead"><a class="back" href="#/dashboard/tests">← Alle Tests</a><div><p class="subj">${dotOf(t.subject)}${esc(t.subject)} · ${esc(t.kind)} · ${shortDate(t.date)}</p><h3 class="dt">${esc(t.title)}</h3></div><a class="btn" href="${testHref(id)}">So sehen es die anderen</a></div>
  <div class="adm-grid"><div class="g1" style="gap:22px">
    <form id="fMat" class="card g1" autocomplete="off" data-test="${esc(id)}"><h3>Hinzufügen</h3>
      <div class="seg" role="group" aria-label="Art des Materials">${[['video','Video'],['bild','Bild'],['text','Notizen'],['html','HTML-Quiz']].map(([kk,l])=>`<button type="button" data-act="mkind" data-id="${kk}" aria-pressed="${k===kk}">${l}</button>`).join('')}</div>
      ${fields}
      <div class="row" style="margin-top:0"><button class="btn pri">Hinzufügen</button></div></form>
    <details class="card qdet"${S.qOpen?' open':''}><summary>Quiz mit eigenen Fragen schreiben (ohne HTML)</summary>
    <form id="fQuiz" class="g1" autocomplete="off" data-test="${esc(id)}" data-id=""><h3 id="fQuizH">Quiz anlegen</h3>
      <label class="fld" for="qTitle">Titel<input id="qTitle" type="text" maxlength="100" required placeholder="z. B. Übung ${esc(t.title)}"></label>
      <label class="fld" for="qText">Fragen <span class="hint">„+“ richtig, „-“ falsch, „&gt;“ Erklärung. Leerzeile zwischen Fragen.</span><textarea id="qText" rows="12" required placeholder="Was ist 3 · 4?&#10;+ 12&#10;- 7&#10;- 34&#10;&gt; Drei Vierer sind zwölf.&#10;&#10;Nächste Frage …"></textarea></label>
      <div class="row" style="margin-top:0"><button class="btn pri">Quiz speichern</button>${isAdmin()?`<button class="btn" type="button" data-act="kiquiz" data-id="${esc(id)}">Mit KI vorschlagen</button>`:''}<button class="btn" type="reset">Leeren</button></div>
      ${isAdmin()?'<p class="hint">„Mit KI vorschlagen“ erstellt 5 Fragen. Vor dem Speichern prüfen.</p>':''}</form></details>
  </div><div>
    <h3>Lernmaterial (${mats.length})</h3><ul class="alist" style="margin-top:12px">${mats.length?mats.map(m=>`<li><div class="info"><b><span class="tag">${KL[m.kind]||esc(m.kind)}</span>${esc(m.title||'(ohne Titel)')}</b><span>${esc(mdesc(m))}${by(m)}</span></div>${mine(m)?`<div class="acts"><button class="btn sm del" type="button" data-act="del" data-t="materials" data-id="${esc(m.id)}">Löschen</button></div>`:''}</li>`).join(''):'<li class="empty">Noch kein Material. Links Video, Bild, Notizen oder ein HTML-Quiz hinzufügen.</li>'}</ul>
    <h3 style="margin-top:26px">Fragen-Quiz (${qs.length})</h3><ul class="alist" style="margin-top:12px">${qs.length?qs.map(q=>`<li><div class="info"><b>${esc(q.title)}</b><span>${validQs(q).length} Fragen${by(q)}</span></div>${mine(q)?`<div class="acts"><button class="btn sm" type="button" data-act="eq" data-id="${esc(q.id)}">Ändern</button><button class="btn sm del" type="button" data-act="del" data-t="quizzes" data-id="${esc(q.id)}">Löschen</button></div>`:''}</li>`).join(''):'<li class="empty">Noch kein Fragen-Quiz.</li>'}</ul>
    ${isAdmin()?`<h3 style="margin-top:26px">Lernfortschritt der Klasse</h3><ul class="alist clist" style="margin-top:12px">${klasseHtml(id)}</ul>`:''}
    ${mine(t)?`<details style="margin-top:26px"><summary>Datum, Thema oder Fach ändern</summary>${testForm(t)}</details>`:''}
  </div></div>`;
}
function klasseHtml(id){
  if(!progOf(id).total)return '<li class="empty">Sobald es Material oder ein Quiz gibt, siehst du hier, wie weit alle sind.</li>';
  const rows=S.profiles.filter(p=>p.approved).map(p=>({p,pr:progOf(id,p.id)})).sort((a,b)=>b.pr.pct-a.pr.pct||nameOf(a.p).localeCompare(nameOf(b.p)));
  return rows.map(({p,pr})=>`<li><div class="info"><b>${esc(nameOf(p))}</b><span>${pr.done} von ${pr.total} erledigt</span></div><span class="pct">${pmini(pr)}${pr.pct} %</span></li>`).join('');
}
function dashKonten(){
  const pend=S.profiles.filter(p=>!p.approved).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  const mem=S.profiles.filter(p=>p.approved).sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
  const login=p=>nameOf(p)!==p.username?`Anmeldename: ${esc(p.username)} · `:'';
  const renBtn=p=>`<button class="btn sm" type="button" data-act="rename" data-id="${esc(p.id)}">Name ändern</button>`;
  // Formular zum Umbenennen ersetzt die Knöpfe der Zeile, solange es offen ist.
  const renForm=p=>{const id=esc(p.id);return `<form class="rform" data-id="${id}" autocomplete="off"><label class="sr" for="rn-${id}">Neuer Name für ${esc(p.username)}</label><input id="rn-${id}" type="text" maxlength="40" value="${esc(p.display_name||'')}" placeholder="${esc(p.username)}"><button class="btn sm pri">Speichern</button><button class="btn sm" type="button" data-act="rename" data-id="">Abbrechen</button><span class="hint" style="flex-basis:100%">Leer = Anmeldename.</span></form>`};
  return `<p class="hint" style="margin-bottom:16px">Uploader dürfen Tests und Material hochladen.</p><div class="adm-grid"><div><h3>Warten auf Freischaltung (${pend.length})</h3><ul class="alist" style="margin-top:12px">${pend.length?pend.map(p=>`<li><div class="info"><b>${esc(nameOf(p))}</b><span>${login(p)}registriert ${ago(p.created_at)}</span></div>${S.renaming===p.id?renForm(p):`<div class="acts"><button class="btn sm pri" type="button" data-act="approve" data-id="${esc(p.id)}">Freischalten</button>${renBtn(p)}<button class="btn sm del" type="button" data-act="del" data-t="profiles" data-id="${esc(p.id)}">Ablehnen</button></div>`}</li>`).join(''):'<li class="empty">Gerade wartet niemand. Neue Konten erscheinen hier.</li>'}</ul></div>
  <div><h3>Freigeschaltet (${mem.length})</h3><ul class="alist" style="margin-top:12px">${mem.map(p=>{const self=p.id===S.me.id;return `<li><div class="info"><b>${esc(nameOf(p))}${p.role==='admin'?'<span class="tag adm">Admin</span>':p.can_upload?'<span class="tag upl">Uploader</span>':''}${self?'<span class="tag">du</span>':''}</b><span>${login(p)}dabei seit ${dayOf(p.created_at)}</span></div>${S.renaming===p.id?renForm(p):`<div class="acts">${renBtn(p)}${self?'':`${p.role==='admin'?'':`<button class="btn sm${p.can_upload?'':' pri'}" type="button" data-act="upl" data-id="${esc(p.id)}" data-v="${p.can_upload?'0':'1'}">${p.can_upload?'Hochladen verbieten':'Hochladen erlauben'}</button>`}<button class="btn sm" type="button" data-act="role" data-id="${esc(p.id)}" data-v="${p.role==='admin'?'student':'admin'}">${p.role==='admin'?'Admin entfernen':'Zum Admin machen'}</button><button class="btn sm del" type="button" data-act="block" data-id="${esc(p.id)}">Sperren</button>`}</div>`}</li>`}).join('')}</ul></div></div>`;
}
function dashKlasse(){
  const n={k:S.profiles.filter(p=>p.approved).length,t:S.tests.length,m:S.materials.length,q:S.quizzes.length,p:S.posts.length};
  return `<div class="adm-grid"><form id="fKlasse" class="card g1" autocomplete="off"><h3>Klasse und Startseite</h3>
    <label class="fld" for="kName">Name der Klasse <span class="hint">steht oben auf der Startseite</span><input id="kName" type="text" maxlength="40" value="${esc(S.settings.klasse||'')}" placeholder="z. B. Klasse 9b"></label>
    <label class="fld" for="kSub">Text unter der Überschrift<input id="kSub" type="text" maxlength="160" value="${esc(S.settings.untertitel||'')}" placeholder="Klick auf einen Test: Dort warten Videos, Bilder, Notizen und Quiz zum Üben."></label>
    <label class="fld" for="kNote">Mitteilung an die Klasse<textarea id="kNote" rows="3" maxlength="400" placeholder="z. B. Am Freitag fällt Mathe aus.">${esc(S.settings.hinweis||'')}</textarea><span class="hint">Erscheint auf der Startseite.</span></label>
    <div class="row" style="margin-top:0"><button class="btn pri">Speichern</button></div></form>
  <div class="card"><h3>Überblick</h3><p>${n.k} freigeschaltete Konten, ${n.t} Tests, ${n.m} Lernmaterialien, ${n.q} Quiz, ${n.p} Forenbeiträge.</p>
    <p class="hint">1 GB Speicher, max. 50 MB pro Datei. Nach einer Woche ohne Nutzung pausiert Supabase.</p></div></div>`;
}
const parseQ=txt=>String(txt).split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length).map(L=>{
  const q={q:'',a:[],c:-1,x:''};
  for(const l of L){if(l[0]==='+'){q.c=q.a.length;q.a.push(l.slice(1).trim())}else if(l[0]==='-'){q.a.push(l.slice(1).trim())}else if(l[0]==='>'){q.x+=(q.x?' ':'')+l.slice(1).trim()}else q.q+=(q.q?' ':'')+l}
  return q}).filter(q=>q.q&&q.a.length>1&&q.c>=0);
const serQ=qs=>validQs({questions:qs}).map(q=>[q.q,...q.a.map((t,i)=>(i===q.c?'+ ':'- ')+t),...(q.x?['> '+q.x]:[])].join('\n')).join('\n\n');

/* ---------- Laden ---------- */
async function loadAll(){
  const T=[['profiles'],['tests','date'],['materials'],['quizzes'],['quiz_results'],['posts'],['comments'],['votes'],['settings','key'],['progress']];
  const r=await Promise.all(T.map(([t,o])=>api.all(t,o).catch(e=>{console.warn('Laden fehlgeschlagen:',t,e);return []})));
  [S.profiles,S.tests,S.materials,S.quizzes,S.results,S.posts,S.comments,S.votes]=r;
  S.settings=Object.fromEntries((r[8]||[]).map(x=>[x.key,x.value]));
  S.progress=r[9]||[];
  const me=S.profiles.find(p=>p.id===(S.me&&S.me.id));if(me)S.me=me;
  const paths=S.materials.map(x=>x.storage_path).filter(Boolean);
  S.urls=paths.length?await api.urls(paths).catch(()=>({})):{};
  S.loaded=true;S.loadedAt=Date.now();
}
async function reload(){try{await loadAll()}catch(e){toast(errText(e))}route()}
let startedFor;
async function start(force){
  const uid=S.session&&S.session.user?S.session.user.id:null;
  if(!force&&uid===startedFor)return;startedFor=uid;
  if(!uid){S.me=null;S.loaded=false;renderAuth();return}
  app.innerHTML='<p class="boot">Lernplan lädt …</p>';
  try{S.me=await api.me(uid)}catch(e){S.me=null;toast(errText(e))}
  if(startedFor!==uid)return;
  if(!S.me){renderNoProfile();return}
  if(!S.me.approved){renderPending();return}
  await loadAll().catch(e=>toast(errText(e)));
  if(startedFor!==uid)return;
  lastView='';route();
}

/* ---------- Aktionen ---------- */
async function doDelete(t,id){
  try{
    let files=[];
    if(t==='materials'){const m=S.materials.find(x=>x.id===id);if(m&&m.storage_path)files=[m.storage_path]}
    if(t==='tests')files=matsOf(id).map(m=>m.storage_path).filter(Boolean);
    await api.remove(t,id);
    if(files.length){try{await api.removeFiles(files)}catch(e){console.warn('Dateien wurden nicht gelöscht:',e)}}
    if(t==='quizzes'&&S.q&&S.q.id===id)S.q=null;
    toast('Gelöscht.');
    if(t==='posts')location.hash='#/forum';
    if(t==='tests'&&/^#\/(dashboard\/test|test)\//.test(location.hash))location.hash='#/dashboard/tests';
    await reload();
  }catch(e){toast(errText(e))}
}
async function setProfile(id,patch,done){try{await api.update('profiles',id,patch);toast(done);await reload()}catch(e){toast(errText(e))}}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==='atab'){S.authTab=id;renderAuth()}
  else if(a==='logout'){api.signOut().catch(()=>{});S.session=null;S.authTab='login';S.q=null;S.newPost=false;S.replyTo=null;S.filter='Alle';S.renaming=null;S.ki={};S.kiBusy=false;S.progress=[];document.body.classList.remove('lock');location.hash='';start()}
  else if(a==='recheck')start(true);
  else if(a==='day')zoomDay(b);
  else if(a==='dayback')unzoomDay();
  else if(a==='filter'){S.filter=id;route()}
  else if(a==='pref'){const k=b.dataset.k;savePrefs({[k]:k==='weeks'?+b.dataset.v:b.dataset.v});route()}
  else if(a==='prefreset'){savePrefs(PREF0);route();toast('Einstellungen zurückgesetzt.')}
  else if(a==='fsort'){S.fsort=id;route()}
  else if(a==='newpost'){S.newPost=!S.newPost;route()}
  else if(a==='toquiz'){const q=$('quiz');if(q)q.scrollIntoView({behavior:smooth(),block:'start'})}
  else if(a==='toki'){const k=$('ki');if(k){k.scrollIntoView({behavior:smooth(),block:'start'});const ta=$('kiFrage');if(ta)ta.focus({preventScroll:true})}}
  else if(a==='quiz'){startQuiz(id);renderQuizSel();renderPlayer()}
  else if(a==='pick')pick(+id);
  else if(a==='next')nextQ();
  else if(a==='again'&&S.q){startQuiz(S.q.id);renderPlayer()}
  else if(a==='play'){const x=S.materials.find(v=>v.id===id),yt=x&&ytId(x.url||'');if(yt)b.outerHTML=`<div class="th"><iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0" title="${esc(x.title||'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`}
  else if(a==='vote')vote(b.dataset.k,id,+b.dataset.v);
  else if(a==='reply'){S.replyTo=id||null;route()}
  else if(a==='mkind'){S.matKind=id;route()}
  else if(a==='approve')setProfile(id,{approved:true},'Konto freigeschaltet.');
  else if(a==='block')setProfile(id,{approved:false},'Konto gesperrt. Es steht jetzt unter „Warten auf Freischaltung“.');
  else if(a==='role')setProfile(id,{role:b.dataset.v},b.dataset.v==='admin'?'Ist jetzt Admin.':'Ist jetzt kein Admin mehr.');
  else if(a==='rename'){S.renaming=id||null;route();const el=id&&$('rn-'+id);if(el){el.focus();el.select()}}
  else if(a==='mark')mark(id);
  else if(a==='upl')setProfile(id,{can_upload:b.dataset.v==='1'},b.dataset.v==='1'?'Darf jetzt hochladen.':'Darf nicht mehr hochladen.');
  else if(a==='hqmax'){const w=$('hq-'+id);if(w){const on=!w.classList.contains('max');w.classList.toggle('max',on);document.body.classList.toggle('lock',on);b.textContent=on?'Schließen':'Groß anzeigen';if(on)b.focus()}}
  else if(a==='kisug'){const ta=$('kiFrage'),f=$('fKi');if(ta&&f&&!S.kiBusy){ta.value=b.dataset.q||'';f.requestSubmit()}}
  else if(a==='kiquiz')kiQuiz(id,b);
  else if(a==='del'){if(b.dataset.armed)doDelete(b.dataset.t,id);else{b.dataset.armed='1';const o=b.textContent;b.textContent='Wirklich löschen?';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent=o}},4000)}}
  else if(a==='eq'){const q=S.quizzes.find(x=>x.id===id),f=$('fQuiz');if(q&&f){const dt=f.closest('details');if(dt)dt.open=true;f.dataset.id=q.id;$('qTitle').value=q.title;$('qText').value=serQ(q.questions||[]);$('fQuizH').textContent='Quiz ändern';f.scrollIntoView({behavior:smooth(),block:'start'})}}
});
// Höhe der HTML-Quiz-Rahmen: nur Zahlen von den eigenen Rahmen annehmen.
addEventListener('message',e=>{
  const d=e.data;if(!d||typeof d!=='object'||typeof d.lpH!=='number'||!isFinite(d.lpH))return;
  document.querySelectorAll('iframe.hqf').forEach(f=>{if(f.contentWindow!==e.source)return;const h=Math.round(Math.max(380,Math.min(2400,d.lpH))),cur=parseInt(f.style.height)||0;if(Math.abs(h-cur)>24)f.style.height=h+'px'});
});
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&e.target.dataset.act==='day'){e.preventDefault();zoomDay(e.target);return}
  if(e.key!=='Escape')return;if(document.querySelector('.dz.open')){unzoomDay();return}const w=document.querySelector('.hq.max');if(w){const b=w.querySelector('[data-act="hqmax"]');if(b)b.click()}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.pref;if(k)savePrefs({[k]:e.target.checked})});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('qdet'))S.qOpen=e.target.open},true);
document.addEventListener('reset',e=>{const f=e.target;if(f.id==='fQuiz')setTimeout(()=>{f.dataset.id='';const h=$('fQuizH');if(h)h.textContent='Quiz anlegen'},0)});
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target,btn=f.querySelector('button:not([type=button]):not([type=reset])');
  const busy=on=>{if(btn)btn.disabled=on};
  try{
    if(f.id==='fLogin'){
      const name=$('lName').value.trim();
      if(!validName(name)){$('aErr').textContent='Benutzername oder Passwort stimmt nicht.';return}
      busy(true);$('aErr').textContent='';
      const r=await api.signIn(mailOf(name),$('lPw').value);S.session=r.session;start();
    }else if(f.id==='fReg'){
      const name=$('rName').value.trim(),pw=$('rPw').value;
      if(!validName(name)){$('aErr').textContent='Benutzername: 3 bis 20 Zeichen, a bis z, 0 bis 9, Punkt, Minus, Unterstrich.';return}
      if(pw.length<6){$('aErr').textContent='Das Passwort braucht mindestens 6 Zeichen.';return}
      if(pw!==$('rPw2').value){$('aErr').textContent='Die Passwörter sind nicht gleich.';return}
      busy(true);$('aErr').textContent='';
      const r=await api.signUp(mailOf(name),pw,name);
      if(r.session){S.session=r.session;start()}
      else{S.authTab='login';renderAuth('Konto erstellt, aber Supabase verlangt noch eine E-Mail-Bestätigung. Admin: „Confirm email“ ausschalten (ANLEITUNG.md, Schritt 3).')}
    }else if(f.id==='fTest'){
      const data={subject:$('tSubj').value,kind:$('tKind').value,title:$('tTitle').value.trim(),date:$('tDate').value,topics:$('tTopics').value.split('\n').map(s=>s.trim()).filter(Boolean)};
      if(!data.title||!data.date){toast('Thema und Datum fehlen noch.');return}
      busy(true);const id=f.dataset.id;
      if(id){await api.update('tests',id,data);toast('Test gespeichert.');await reload()}
      else{const r=await api.insert('tests',data);f.reset();toast('Test angelegt. Jetzt Lernmaterial und Quiz hinzufügen.');await loadAll().catch(()=>{});location.hash=editHref(r.id)}
    }else if(f.id==='fMat'){
      const k=S.matKind,title=$('mTitle').value.trim(),row={test_id:f.dataset.test,kind:k,title};
      if(k==='html'){
        const file=$('mFile').files[0]||null;
        if(file&&file.size>MAX_HTML*4){toast('Die HTML-Datei ist zu groß (höchstens 500 KB).');return}
        const html=file?await file.text():$('mBody').value;
        if(!html.trim()){toast('Lade eine HTML-Datei hoch oder füg den HTML-Code ein.');return}
        if(html.length>MAX_HTML){toast('Das HTML ist zu lang (höchstens 500 000 Zeichen).');return}
        if(!/<[a-z!]/i.test(html)){toast('Das sieht nicht nach HTML aus.');return}
        row.body=html;row.title=title||(file?file.name.replace(/\.html?$/i,''):'')||'HTML-Quiz';
      }else if(k==='text'){
        const body=$('mBody').value.trim(),file=$('mFile').files[0]||null;
        if(!title){toast('Gib den Notizen einen Titel.');return}
        if(file){
          if(typeOf(file)!=='application/pdf'){toast('Nur PDF-Dateien.');return}
          if(file.size>MAX_FILE){toast(`Die Datei ist ${mb(file.size)} groß, erlaubt sind 50 MB.`);return}
          busy(true);if(btn)btn.textContent=`Lädt hoch (${mb(file.size)}) …`;
          try{row.storage_path=await api.upload(file,'application/pdf')}finally{if(btn)btn.textContent='Hinzufügen'}
          row.kind='pdf';if(body)row.body=body;
        }else{if(!body){toast('Schreib Notizen oder wähle eine PDF-Datei.');return}row.body=body}
      }else{
        const file=$('mFile').files[0]||null,u=k==='video'?$('mUrl').value.trim():'';
        if(k==='video'&&!title){toast('Gib dem Video einen Titel.');return}
        if(!file&&!u){toast(k==='bild'?'Wähle ein Bild aus.':'Lade ein Video hoch oder trag einen Link ein.');return}
        if(file){
          const type=typeOf(file);
          if(!type||type==='application/pdf'||(k==='video')!==type.startsWith('video/')){toast(k==='bild'?'Nur JPG, PNG, WebP oder GIF.':'Nur MP4- oder WebM-Videos.');return}
          if(file.size>MAX_FILE){toast(`Die Datei ist ${mb(file.size)} groß, erlaubt sind 50 MB.${k==='video'?' Lange Videos bei YouTube hochladen und den Link eintragen.':''}`);return}
          busy(true);if(btn)btn.textContent=`Lädt hoch (${mb(file.size)}) …`;
          try{row.storage_path=await api.upload(file,type)}finally{if(btn)btn.textContent='Hinzufügen'}
        }else{if(!safeUrl(u)){toast('Der Link muss mit https:// beginnen.');return}row.url=u}
      }
      busy(true);
      try{await api.insert('materials',row)}catch(err){if(row.storage_path){try{await api.removeFiles([row.storage_path])}catch(x){}}throw err}
      f.reset();toast('Hinzugefügt.');await reload();
    }else if(f.id==='fQuiz'){
      const qs=parseQ($('qText').value);
      if(!qs.length){toast('Keine gültige Frage gefunden. Jede Frage braucht eine Zeile mit + und mindestens eine mit -.');return}
      const id=f.dataset.id,data={test_id:f.dataset.test,title:$('qTitle').value.trim()||'Quiz',questions:qs};
      busy(true);
      if(id)await api.update('quizzes',id,data);else await api.insert('quizzes',data);
      f.reset();f.dataset.id='';toast(`Quiz mit ${qs.length} ${qs.length===1?'Frage':'Fragen'} gespeichert.`);await reload();
    }else if(f.classList.contains('rform')){
      const id=f.dataset.id,v=f.querySelector('input').value.trim().replace(/\s+/g,' '),low=v.toLowerCase();
      if(v.length>40){toast('Der Name darf höchstens 40 Zeichen haben.');return}
      if(v&&S.profiles.some(p=>p.id!==id&&(nameOf(p).toLowerCase()===low||p.username.toLowerCase()===low))){toast('Diesen Namen hat schon jemand. Nimm einen anderen.');return}
      busy(true);await api.update('profiles',id,{display_name:v||null});S.renaming=null;toast(v?'Name geändert.':'Name zurückgesetzt.');await reload();
    }else if(f.id==='fKi'){
      const ta=$('kiFrage'),frage=ta.value.trim(),tid=f.dataset.test;if(!frage||S.kiBusy)return;
      const log=S.ki[tid]=S.ki[tid]||[],verlauf=log.slice(-6);
      log.push({role:'user',content:frage});ta.value='';S.kiBusy=tid;paintKi(tid);busy(true);
      try{
        const r=await api.ki({art:'frage',test_id:tid,frage,verlauf});
        log.push({role:'assistant',content:String(r&&r.text||'').trim()||'Die KI hat nichts geantwortet. Versuch es nochmal.'});
        if(r&&typeof r.rest==='number'&&r.rest>=0&&r.rest<=3)toast(r.rest?`Du hast heute noch ${r.rest} KI-${r.rest===1?'Frage':'Fragen'}.`:'Das war deine letzte KI-Frage für heute.');
      }catch(err){log.pop();if(!ta.value)ta.value=frage;throw err}
      finally{S.kiBusy=false;paintKi(tid)}
    }else if(f.id==='fKlasse'){
      busy(true);await api.setSetting('klasse',$('kName').value.trim());await api.setSetting('untertitel',$('kSub').value.trim());await api.setSetting('hinweis',$('kNote').value.trim());toast('Gespeichert.');await reload();
    }else if(f.id==='fPw'){
      const a=$('pw1').value,b2=$('pw2').value,err=$('pwErr');err.textContent='';
      if(a.length<6){err.textContent='Das Passwort braucht mindestens 6 Zeichen.';return}
      if(a!==b2){err.textContent='Die Passwörter sind nicht gleich.';return}
      busy(true);try{await api.updatePassword(a);f.reset();toast('Passwort geändert.')}catch(e2){err.textContent=errText(e2)}finally{busy(false)}
    }else if(f.id==='fPost'){
      const title=$('pTitle').value.trim(),body=$('pBody').value.trim();if(!title||!body)return;
      busy(true);const r=await api.insert('posts',{subject:$('pSubj').value,title,body});
      S.newPost=false;S.posts.push(r);location.hash='#/post/'+encodeURIComponent(r.id);
    }else if(f.classList.contains('cform')){
      const ta=f.querySelector('textarea'),body=ta.value.trim();if(!body)return;
      busy(true);const r=await api.insert('comments',{post_id:f.dataset.post,parent_id:f.dataset.parent||null,body});
      ta.value='';S.comments.push(r);S.replyTo=null;route();
    }
  }catch(err){const m=errText(err);if($('aErr'))$('aErr').textContent=m;else toast(m)}
  finally{busy(false)}
});
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||!S.loaded)return;
  const age=Date.now()-S.loadedAt,view=(location.hash.replace(/^#\/?/,'').split('/')[0])||'start';
  const typing=[...document.querySelectorAll('#view textarea,#view input[type=text]')].some(el=>el.value);
  if(typing)return;
  if((['start','forum','post'].includes(view)&&age>60000)||(view==='test'&&age>5*3600000))reload();
});

/* ---------- Start ---------- */
(async()=>{
  if(!api){renderSetup();return}
  try{S.session=await api.session()}catch(e){S.session=null}
  api.onAuth((ev,s)=>{S.session=s;start()});
  start();
})();
})();
