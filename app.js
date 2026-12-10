/* Lernplan der Klasse: Web-App. Supabase liefert Datenbank, Anmeldung und Dateispeicher. */
(() => {
'use strict';
const CFG = window.LERNPLAN_CONFIG || {};

/* ---------- Grundlagen ---------- */
const SUBJ={Mathe:'#7a9cf0',Deutsch:'#ef7f90',Englisch:'#efc86a',Biologie:'#6fcf97',Geschichte:'#e0a26c',Physik:'#a991ef',Chemie:'#6cc6d3',Erdkunde:'#b2cf6c','Französisch':'#ec8cc4',Latein:'#c9a07f',Informatik:'#a3b3cc',Kunst:'#ef9a6c',Allgemein:'#9aa0b8'};
const ABBR={Mathe:'M',Deutsch:'D',Englisch:'E',Biologie:'Bio',Geschichte:'G',Physik:'Ph',Chemie:'Ch',Erdkunde:'Ek','Französisch':'F',Latein:'L',Informatik:'Inf',Kunst:'Ku',Allgemein:'All'};
const KINDS={Schularbeit:'SA',Klassenarbeit:'KA',Test:'Test',Vokabeltest:'Voka',Hausaufgabe:'HÜ',Referat:'Ref',Abgabe:'Abg'};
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
const EXT={'video/mp4':'mp4','video/webm':'webm','image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','application/pdf':'pdf','video/quicktime':'mov'};
const MAX_HTML=500000;
const BY_END={mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm',mov:'video/quicktime',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',pdf:'application/pdf'};
const typeOf=f=>{if(has(EXT,f.type))return f.type;const e=(String(f.name).split('.').pop()||'').toLowerCase();return has(BY_END,e)?BY_END[e]:''};
const linkify=s=>String(s).split(/(https:\/\/[^\s"'<>]+)/g).map((part,i)=>{if(!(i%2))return esc(part);const m=part.match(/^(.*?)([.,;:!?)\]]*)$/);return `<a href="${esc(m[1])}" target="_blank" rel="noopener noreferrer">${esc(m[1])}</a>${esc(m[2])}`}).join('');
// Chemische Formeln: Zahlen nach einem Elementsymbol oder einer Klammer tiefstellen (H2O → H₂O, Ca(OH)2, 2H2O).
// Arbeitet nur auf Text außerhalb von HTML-Tags, damit Links und Attribute unverändert bleiben.
const CHEM_RE=/(^|[^A-Za-z0-9])(\d*)((?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+)(?![a-z])/g;
const chem=h=>String(h).split(/(<[^>]*>)/).map((t,i)=>i%2||!/\d/.test(t)?t:t.replace(CHEM_RE,(m,pre,koef,f)=>/(?:[A-Za-z)])\d/.test(f)?pre+koef+f.replace(/([A-Za-z)])(\d+)/g,'$1<sub>$2</sub>'):m).replace(/<sub>(\d+)<\/sub>([+−-])(?![A-Za-z0-9])/g,'<sup>$1$2</sup>')).join('');
const paras=s=>String(s||'').trim().split(/\n\s*\n/).map(p=>`<p>${chem(linkify(p).replace(/\n/g,'<br>'))}</p>`).join('');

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
    upsert:async(t,rows,onConflict)=>ok(await sb.from(t).upsert(rows,onConflict?{onConflict}:{}).select()),
    unreact:async(sid,art)=>ok(await sb.from('shorty_reaktion').delete().match({sid,art,user_id:(await sb.auth.getUser()).data.user.id})),
    remove:async(t,id)=>{const d=ok(await sb.from(t).delete().eq('id',id).select('id'));if(!d||!d.length)throw new Error('permission denied')},
    setSetting:async(key,value)=>{ok(await sb.from('settings').upsert({key,value}))},
    upload:async(file,type)=>{const id=crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2);const path=id+'.'+EXT[type];ok(await sb.storage.from(B).upload(path,file,{contentType:type,upsert:false}));return path},
    removeFiles:async paths=>{if(paths.length)ok(await sb.storage.from(B).remove(paths))},
    urls:async paths=>{const d=ok(await sb.storage.from(B).createSignedUrls(paths,6*3600));return Object.fromEntries((d||[]).filter(x=>x.signedUrl&&!x.error).map(x=>[x.path,x.signedUrl]))},
    // KI läuft über die Supabase-Funktion "ki". Der OpenRouter-Schlüssel liegt nur dort, nie im Browser.
    updatePassword:async password=>{ok(await sb.auth.updateUser({password}))},
    // Mitteilungen aufs Handy über die Supabase-Funktion "push".
    rpc:async(n,a)=>ok(await sb.rpc(n,a)),
    lernstand:async(uid,tid)=>{const r=ok(await sb.from('lernstand').select('daten').eq('user_id',uid).eq('test_id',tid).maybeSingle());return r?r.daten:null},
    untis:async()=>{const r=await sb.functions.invoke('untis',{body:{}});if(r.error){let m='';try{const j=await r.error.context.json();m=j&&j.fehler}catch(e){}throw new Error(m||r.error.message)}return r.data},
    push:async body=>{const r=await sb.functions.invoke('push',{body});if(r.error)throw r.error;return r.data},
    ki:async body=>{const r=await Promise.race([sb.functions.invoke('ki',{body}),new Promise((_,no)=>setTimeout(()=>no(new Error('Die KI braucht zu lange. Versuch es nochmal.')),90000))]);if(r.error){let m='';try{const j=await r.error.context.json();m=j&&j.fehler}catch(e){}throw new Error(m||r.error.message)}return r.data}
  };
}
const api=window.LERNPLAN_API||supaApi();

/* ---------- Eigene Einstellungen: nur auf diesem Gerät gespeichert ---------- */
const ACCENTS={orange:['Orange','#ec9238'],lime:['Limette','#b6d82c'],cyan:['Türkis','#2fbad8'],violett:['Violett','#8f80f2'],pink:['Pink','#e4609c']};
const PREF0={acc:'orange',size:'normal',weeks:5,forum:true,past:true,motion:true};
const PK='lernplan-einstellungen';
// v2: Standardfarbe ist Orange. Ältere Speicherstände hatten Limette nur als damaligen Standard drin, das wird einmal verworfen.
let P=(()=>{try{const o=JSON.parse(localStorage.getItem(PK)||'{}');if(!o.v&&o.acc==='lime')delete o.acc;return Object.assign({},PREF0,o,{v:2})}catch(e){return Object.assign({},PREF0,{v:2})}})();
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
const S={session:null,abos:[],fort:[],me:null,profiles:[],tests:[],materials:[],quizzes:[],results:[],posts:[],comments:[],votes:[],progress:[],themen:[],inhalte:[],lern:[],lstep:{},lcheck:{},spick:{},kz:null,pq:null,sim:null,simT:0,askRef:null,askSubj:'',settings:{},urls:{},loaded:false,loadedAt:0,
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
const matsOf=id=>S.materials.filter(m=>m.test_id===id&&m.kind!=='shorty').sort(byCreated);
const shortsOf=id=>S.materials.filter(m=>m.test_id===id&&m.kind==='shorty').sort((a,b)=>String(a.title).localeCompare(String(b.title),'de',{numeric:true}));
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
  const mats=matsOf(testId),qs=quizzesOf(testId).filter(q=>validQs(q).length),les=S.inhalte.filter(x=>x.test_id===testId&&x.typ==='lektion'),ka=S.inhalte.filter(x=>x.test_id===testId&&x.typ==='karte');
  const ls=uid===S.me.id?myLs(testId):lsOf(testId,uid),total=mats.length+qs.length+les.length+ka.length;
  const done=mats.filter(m=>S.progress.some(x=>x.user_id===uid&&x.material_id===m.id)).length+qs.filter(q=>passed(q,uid)).length+les.filter(l=>ls.lektionen[l.id]).length+ka.filter(k=>(ls.karten[k.id]||{}).box>=2).length;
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
const dotOf=()=>'';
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
    <p>Tests, Lernen, Forum.</p>
    <div class="mini" aria-hidden="true">${mini}</div>
  </section>
  <section class="abox"><div class="card">
    <div class="atabs"><button type="button" data-act="atab" data-id="login" aria-pressed="${!reg}">Anmelden</button><button type="button" data-act="atab" data-id="reg" aria-pressed="${reg}">Konto erstellen</button></div>
    ${reg?`<form id="fReg" class="g1" autocomplete="on">
      <label class="fld" for="rName">Benutzername<input id="rName" name="username" type="text" required minlength="3" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false"><span class="hint">3 bis 20 Zeichen, a–z, 0–9 . - _</span></label>
      <label class="fld" for="rPw">Passwort<input id="rPw" type="password" required minlength="6" autocomplete="new-password"><span class="hint">mind. 6 Zeichen</span></label>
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
  const nav=[['start','#/','Tests'],['forum','#/forum','Forum'],['ki','#/ki','KI']];
  if(isAdmin())nav.push(['dashboard','#/dashboard','Dashboard']);
  else if(canUp())nav.push(['dashboard','#/dashboard','Hochladen']);
  const cur=view==='post'?'forum':view==='test'?'start':view;
  const fk='lernplan-forum-gesehen-'+S.me.id,now=new Date().toISOString();let seen='';
  try{seen=localStorage.getItem(fk)||''}catch(e){}
  const gf=String((S.gel||{}).forum||'');if(gf>seen)seen=gf;
  if(!seen||cur==='forum'){try{localStorage.setItem(fk,now)}catch(e){}if(!seen||Date.parse(now)-Date.parse(seen)>30000)gelSave('forum',now);seen=now}
  const fnew=S.posts.concat(S.comments).filter(x=>x.author_id!==S.me.id&&String(x.created_at)>seen).length;
  const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  app.innerHTML=`<header class="top"><div class="tin"><a class="brand" href="#/">${LOGO}<span>Lernplan</span></a>
  <nav class="nav" aria-label="Bereiche">${nav.map(([k,h,l])=>`<a href="${h}"${cur===k?' aria-current="page"':''}${k==='dashboard'||k==='shorties'?` aria-label="${l}"`:''}>${k==='shorties'?`<svg class="nico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 9v6l4.5-3z"/></svg><span class="nl">${l}</span>`:k==='dashboard'?`<svg class="nico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><span class="nl">${l}</span>`:l}${k==='dashboard'&&pend?`<span class="badge" title="Konten warten auf Freischaltung">${pend}</span>`:''}${k==='forum'&&fnew?`<span class="badge" title="Neu im Forum">${fnew>99?'99+':fnew}</span>`:''}</a>`).join('')}</nav>
  <div class="who">${flameHtml()}<b>${esc(nameOf(S.me))}</b><span class="role${isAdmin()?' adm':canUp()?' upl':''}">${roleOf(S.me)}</span><a class="btn sm ghost ico" href="#/einstellungen" aria-label="Einstellungen"${cur==='einstellungen'?' aria-current="page"':''}>${GEAR}<span class="lbl">Einstellungen</span></a><button class="btn sm ghost out" type="button" data-act="logout">Abmelden</button>
  ${bellHtml()}<div class="pm"><button class="av" type="button" data-act="pmenu" aria-expanded="false" aria-haspopup="true" aria-label="Profil"><span class="avi">${esc(nameOf(S.me).slice(0,1).toUpperCase())}</span><span class="avn">${esc(nameOf(S.me))}</span><svg class="avc" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>${pend?'<i class="avb"></i>':''}</button>
  <div class="pdrop" hidden><p><b>${esc(nameOf(S.me))}</b><span>${roleOf(S.me)}</span></p>${canUp()?`<a href="#/dashboard">${isAdmin()?'Dashboard':'Hochladen'}${pend?`<span class="badge">${pend}</span>`:''}</a>`:''}<a href="#/einstellungen">Einstellungen</a>${standalone()?'':'<button type="button" data-act="install">Zum Homebildschirm</button>'}<button type="button" data-act="logout">Abmelden</button></div></div></div></div></header><main id="view"></main>`;
}
function route(){
  if(!S.loaded||!S.me||!S.me.approved)return;
  const parts=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch(e){return x}});
  const view=parts[0]||'start',arg=parts[1]||'',arg2=parts[2]||'',arg3=parts[3]||'',arg4=parts[4]||'',key=parts.join('/');
  const drafts={};let focus='';
  if(key===lastView){document.querySelectorAll('#view textarea,#view input[type=text]').forEach(el=>{if(el.id&&el.value)drafts[el.id]=el.value});if(document.activeElement&&document.activeElement.id)focus=document.activeElement.id}
  document.body.classList.remove('lock');shell(view);const v=$('view');
  if(view!=='test')stopSim();
  if(view==='test')viewTest(v,arg,arg2,arg3,arg4);
  else if(view==='forum')viewForum(v);
  else if(view==='post')viewPost(v,arg);
  else if(view==='einstellungen')viewSettings(v);
  else if(view==='shorties')viewShorties(v,arg,arg2);
  else if(view==='ki'){viewKi(v,arg,arg2);if(S.kiPending){const q=S.kiPending;S.kiPending=null;setTimeout(()=>{const ta=$('kiFrage'),f=$('fKi');if(ta&&f&&!S.kiBusy){ta.value=q;f.requestSubmit()}},50)}}
  else if(view==='dashboard'&&canUp())viewDash(v,arg||(isAdmin()?'start':'tests'),arg2);
  else viewStart(v);
  for(const k in drafts){const el=$(k);if(el&&!el.value)el.value=drafts[k]}
  if(focus&&$(focus))$(focus).focus({preventScroll:true});
  if(key!==lastView){window.scrollTo(0,0);lastView=key}
}
addEventListener('hashchange',route);
// Shorties am Laptop: Pfeiltasten wischen.
addEventListener('keydown',e=>{const f=$('shFeed');if(!f||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();f.scrollBy({top:(e.key==='ArrowDown'?1:-1)*f.clientHeight,behavior:'smooth'})}});

/* ---------- Start: anstehende Tests ---------- */
const ferOf=d=>(S.ferien||[]).find(f=>String(f.von)<=d&&String(f.bis)>=d)||null;
function calHtml(){
  const t0=today(),start=new Date(t0);start.setDate(start.getDate()-(start.getDay()+6)%7);
  if(t0.getDay()===0||t0.getDay()===6)start.setDate(start.getDate()+7);
  start.setDate(start.getDate()+(S.calOff||0)*7);
  const by={};S.tests.forEach(t=>{(by[String(t.date)]=by[String(t.date)]||[]).push(t)});
  let h='<div class="ch">KW</div>'+['Mo','Di','Mi','Do','Fr'].map(d=>`<div class="ch">${d}</div>`).join('');
  for(let w=0;w<P.weeks;w++){
    const mon=new Date(start);mon.setDate(start.getDate()+w*7);
    h+=`<div class="kw">${isoWeek(mon)}</div>`;
    for(let i=0;i<5;i++){
      const d=new Date(mon);d.setDate(mon.getDate()+i);
      const lab=(d.getDate()===1||(w===0&&i===0))?`${d.getDate()}. ${MON[d.getMonth()]}`:d.getDate();
      const list=by[ymd(d)]||[],ts=list.map(t=>{const c=col(t.subject);return `<span class="tc" style="background:${c};color:${fgOn(c)}"><b>${esc(ab(t.subject))}</b><span>${esc(has(KINDS,t.kind)?KINDS[t.kind]:'')}</span></span>`}).join('');
      const fe=ferOf(ymd(d));
      const lbl=`${WDL[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`+(fe?': '+fe.name:'')+(list.length?': '+list.map(t=>t.subject+' '+t.kind).join(', '):'');
      h+=`<div class="day${list.length?' has':''}${fe?' fer':''}${d<t0?' past':''}${+d===+t0?' today':''}" style="--i:${w*5+i}" role="button" tabindex="0" data-act="day" data-d="${ymd(d)}" aria-label="${esc(lbl)}"><span class="dn">${lab}</span>${fe&&!list.length?`<span class="fern"><span class="fl">${esc(fe.name)}</span><span class="fk">${/ferien/i.test(fe.name)?'Ferien':'frei'}</span></span>`:''}${ts}</div>`;
    }
  }
  const end=new Date(start);end.setDate(start.getDate()+(P.weeks-1)*7+4);
  const yr=d=>d.getFullYear()!==t0.getFullYear()?' '+d.getFullYear():'';
  return {html:h,range:`${start.getDate()}. ${MON[start.getMonth()]}${start.getFullYear()!==end.getFullYear()?yr(start):''} bis ${end.getDate()}. ${MON[end.getMonth()]}${yr(end)}`};
}
// Im Lernplan blättern (Pfeile oder Wischen). Schrittweite: so viele Wochen, wie der Plan zeigt.
function calNav(v){
  const n=+v;S.calDir=n===0?(S.calOff>0?-1:1):n;S.calOff=n===0?0:(S.calOff||0)+n*P.weeks;
  const plan=document.querySelector('.plan');if(!plan){route();return}
  const c=calHtml(),cal=plan.querySelector('.cal'),r=plan.querySelector('.prange'),h=plan.querySelector('[data-v="0"]');
  if(r)r.textContent=c.range;if(h)h.hidden=!S.calOff;
  if(cal){cal.innerHTML=c.html;cal.classList.remove('anim','cnl','cnr');void cal.offsetWidth;if(P.motion)cal.classList.add(S.calDir>0?'cnl':'cnr')}
}
let swX=null,swY=0;
document.addEventListener('touchstart',e=>{const c=e.target.closest&&e.target.closest('.cal');if(!c||document.querySelector('.dz.open')){swX=null;return}swX=e.touches[0].clientX;swY=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if(swX==null)return;const t=e.changedTouches[0],dx=t.clientX-swX,dy=t.clientY-swY;swX=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)calNav(dx<0?1:-1)},{passive:true});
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
  if(!t)return `<div class="cd"><b>0</b><span>Tests eingetragen</span></div><div class="nx"><h3>Gerade steht nichts an</h3><p>${canUp()?'Im Dashboard trägst du den nächsten Test ein.':'Noch nichts eingetragen.'}</p>${canUp()?'<div class="row"><a class="btn hl" href="#/dashboard">Test eintragen</a></div>':''}</div>`;
  const n=daysTo(t.date),pr=progOf(t.id),ka=klasseAvg(t.id);
  return `<div class="cd"><b${n===0?' class="heute"':''}>${n===0?'Heute':n}</b><span>${n===0?'':n===1?'Tag':'Tage'}</span></div>
  <div class="nx"><p class="pill">${esc(t.subject)} · ${esc(t.kind)}</p><h3>${esc(t.title)}</h3></div>
  <div class="nfoot">${pr.total?`<div class="nprog" title="${ka!=null?'Klasse '+ka+' %':''}"><span class="ntrack"><i style="width:${pr.pct}%"></i></span><b>${pr.pct} %</b></div>`:'<span></span>'}<a class="btn hl" href="${testHref(t.id)}">Lernen →</a></div>`;
}
// Laptop: unter dem nächsten Test die folgenden Tests und neue Beiträge, damit links nichts leer bleibt.
function danachHtml(){
  const ts=upcoming().slice(1,5),ps=S.posts.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,ts.length>=3?1:2);
  if(!ts.length&&!ps.length)return '';
  const tl=ts.map(t=>{const n=daysTo(t.date),d=pd(t.date);return `<a class="dn" href="${testHref(t.id)}" style="--c:${col(t.subject)}"><span class="dnd"><b>${d.getDate()}</b>${esc(MON[d.getMonth()]||'')}</span><span class="dnt"><small>${esc(t.subject)} · ${esc(t.kind)}</small><b>${esc(t.title)}</b></span><em>${n===1?'morgen':'in '+n+' Tagen'}</em></a>`}).join('');
  const pl=ps.map(x=>`<a class="dn dp" href="#/post/${encodeURIComponent(x.id)}"><span class="dnt"><small>${esc(x.subject||'Forum')} · ${esc(ago(x.created_at))}</small><b>${esc(x.title||'')}</b></span></a>`).join('');
  return `<div class="danach">${tl?`<h3>Danach</h3>${tl}`:''}${pl?`<h3>Neu im Forum</h3>${pl}`:''}</div>`;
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
  const up=all.filter(t=>String(t.date)>=t0&&on(t.subject));
  const latest=S.posts.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,3);
  v.innerHTML=`<section class="hero band"><div class="hin">
    ${String(S.settings.hinweis||'').trim()?`<p class="notice ttl"><b>Info</b><span>${linkify(String(S.settings.hinweis).trim())}</span></p>`:''}
    <div class="plan" aria-label="Lernplan, ${P.weeks} Wochen"><div class="ph"><h2>Lernplan</h2><div class="pnav"><button class="pbtn" type="button" data-act="calnav" data-v="0"${S.calOff?'':' hidden'}>Heute</button><button class="pbtn" type="button" data-act="calnav" data-v="-1" aria-label="Frühere Wochen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><span class="prange">${cal.range}</span><button class="pbtn" type="button" data-act="calnav" data-v="1" aria-label="Spätere Wochen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div></div><div class="cal${anim?' anim':''}">${cal.html}</div></div>
    <div class="ncol"><div class="next">${nextHtml()}</div>${danachHtml()}</div></div></section>
  <section class="band"><div class="wrap"><div class="sh"><div><h2>Anstehende Tests</h2></div></div>${ch}
    <ol class="tests">${up.length?up.map(testRow).join(''):`<li class="empty">${S.filter==='Alle'?(canUp()?'Noch kein Test.':'Noch kein Test eingetragen.'):`In ${esc(S.filter)} steht gerade kein Test an.`}</li>`}</ol>
    ${all.some(t=>String(t.date)<t0)?`<p class="hint pasthint">Vergangene Tests findest du im Lernplan oben: mit ‹ zurückblättern und auf den Tag tippen.</p>`:''}</div></section>
  ${P.forum?`<section class="band"><div class="wrap"><div class="sh"><div><h2>Neu im Forum</h2></div><a class="btn" href="#/forum">Zum Forum</a></div>
    <div class="plist">${latest.length?latest.map(postCard).join(''):'<p class="empty">Noch keine Beiträge.</p>'}</div></div></section>`:''}`;
}

/* ---------- Einstellungen ---------- */
function pushGrp(){
  const st=pushState(),a=myAbo(),ar=new Set(a?a.arten||[]:[]),ios=isIOS()&&!standalone();
  const art=(k,l)=>`<label class="srow tgl"><span>${l}</span><input type="checkbox" data-part="${k}"${ar.has(k)?' checked':''}></label>`;
  const home=standalone()?'':`<div class="srow"><span>${ios?'':'1. '}Zum Homebildschirm</span><button class="btn sm pri" type="button" data-act="install">Hinzufügen</button></div>`;
  const push=ios?'':st==='an'?`<div class="srow"><span>Mitteilungen</span><button class="btn sm" type="button" data-act="pushoff">Ausschalten</button></div>${art('tests','Neue Tests und Material')}${art('forum','Forum und Antworten an mich')}${art('erinnerung','Erinnerung vor Tests')}<div class="srow"><span>Test-Mitteilung</span><button class="btn sm" type="button" data-act="pushprobe">Senden</button></div>`
    :st==='blockiert'?'<div class="srow"><span>Mitteilungen</span><small class="hint">Im Browser blockiert</small></div>'
    :st==='nein'?'<div class="srow"><span>Mitteilungen</span><small class="hint">Hier nicht möglich</small></div>'
    :'<div class="srow"><span>'+(standalone()?'':'2. ')+'Mitteilungen</span><button class="btn sm pri" type="button" data-act="pushon">Einschalten</button></div>';
  const hint=ios?'Danach hier einschalten.':st==='blockiert'?'Im Browser erlauben.':'';
  return `<div class="sgrp" id="mitteilungen"><h3>Mitteilungen</h3><div class="scard">${home}${push}</div>${hint?`<p class="hint">${hint}</p>`:''}</div>`;
}
function viewSettings(v){
  const me=S.me;
  const seg=(k,list,lab)=>`<div class="seg" role="group" aria-label="${lab}">${list.map(([val,l])=>`<button type="button" data-act="pref" data-k="${k}" data-v="${val}" aria-pressed="${String(P[k])===String(val)}">${l}</button>`).join('')}</div>`;
  const tgl=(k,l)=>`<label class="srow tgl"><span>${l}</span><input type="checkbox" data-pref="${k}"${P[k]?' checked':''}></label>`;
  v.innerHTML=`<section class="band"><div class="wrap setw"><h2>Einstellungen</h2>
  <div class="sgrp"><h3>Konto</h3><div class="scard">
    <div class="srow sme"><span class="avi big">${esc(nameOf(me).slice(0,1).toUpperCase())}</span><span class="smi"><b>${esc(nameOf(me))}</b><small>${roleOf(me)} · dabei seit ${dayOf(me.created_at)}</small></span></div>
    <div class="srow"><span>Anmeldename</span><b>${esc(me.username)}</b></div>
    <details class="srow sdet"><summary><span>Passwort ändern</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></summary>
      <form id="fPw" class="g1" autocomplete="off"><input type="text" name="username" autocomplete="username" value="${esc(me.username)}" hidden>
      <label class="fld" for="pw1">Neues Passwort <span class="hint">mindestens 6 Zeichen</span><input id="pw1" type="password" required minlength="6" autocomplete="new-password"></label>
      <label class="fld" for="pw2">Wiederholen<input id="pw2" type="password" required minlength="6" autocomplete="new-password"></label>
      <p class="err" id="pwErr" role="alert"></p><div class="row" style="margin-top:0"><button class="btn pri">Speichern</button></div></form></details>
  </div></div>
  <div class="sgrp"><h3>Darstellung</h3><div class="scard">
    <div class="srow"><span>Akzentfarbe</span><div class="swatches">${Object.entries(ACCENTS).map(([k,[l,c]])=>`<button type="button" class="sw" data-act="pref" data-k="acc" data-v="${k}" aria-pressed="${P.acc===k}" aria-label="${l}" title="${l}" style="--sw:${c}"></button>`).join('')}</div></div>
    <div class="srow"><span>Schriftgröße</span>${seg('size',[['normal','Normal'],['gross','Groß']],'Schriftgröße')}</div>
    <div class="srow"><span>Lernplan</span>${seg('weeks',[[5,'5'],[7,'7'],[10,'10']],'Wochen im Lernplan')}</div>
    ${tgl('motion','Animationen')}
  </div></div>
  ${pushGrp()}
  <div class="sgrp"><h3>Klasse</h3><div class="scard"><label class="srow tgl"><span>Meinen Fortschritt der Klasse zeigen</span><input type="checkbox" data-fortz="1"${fortZeigen()?' checked':''}></label></div></div>
  <div class="sgrp"><h3>Startseite</h3><div class="scard">${tgl('forum','„Neu im Forum“ zeigen')}</div></div>
  <div class="row"><button class="lnk" type="button" data-act="prefreset">Darstellung zurücksetzen</button></div>
  </div></section>`;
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
/* ---------- Lernbereich pro Test ----------
   Routen: #/test/<id>[/start|themen[/<thema>]|lektion/<id>[/p<n>]|ueben[/karten[/<thema>]|quiz/<modus>]|sim|stelle/<inhalt>]
   Inhalte: Tabelle "inhalte" (feste Text-IDs). Lernstand pro Benutzer und Test: Tabelle "lernstand" (JSON, mit LS0 zusammengeführt). */
const TH_COLS=['#7a9cf0','#ef7f90','#efc86a','#6fcf97','#a991ef','#6cc6d3','#e0a26c','#ec8cc4'];
const LEIT=[0,1,3,7,14,30];
const ord=(a,b)=>(a.reihenfolge||0)-(b.reihenfolge||0)||String(a.id).localeCompare(String(b.id));
const themenOf=tid=>S.themen.filter(x=>x.test_id===tid).sort(ord);
const thOf=id=>S.themen.find(x=>x.id===id)||null;
function thCol(id){const th=thOf(id);if(!th)return '#9aa0b8';if(/^#[0-9a-f]{6}$/i.test(th.farbe||''))return th.farbe;return TH_COLS[Math.max(0,themenOf(th.test_id).indexOf(th))%TH_COLS.length]}
const inhOf=(tid,typ,th)=>S.inhalte.filter(x=>x.test_id===tid&&(!typ||x.typ===typ)&&(!th||x.thema_id===th)).sort(ord);
const D=x=>x&&x.daten&&typeof x.daten==='object'?x.daten:{};
const parasOf=s=>String(s||'').trim().split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
const addDays=n=>{const d=today();d.setDate(d.getDate()+n);return ymd(d)};
const okQ=q=>Array.isArray(q.a)&&q.a.length>1&&Number.isInteger(q.c)&&q.c>=0&&q.c<q.a.length&&q.text;
// Alle Fragen eines Tests: eigene Lerninhalte (typ frage) und Fragen aus den bestehenden Quiz.
function fragenOf(tid,th){
  const own=inhOf(tid,'frage').map(x=>{const d=D(x);return {id:x.id,test_id:tid,thema_id:x.thema_id||'',text:x.text,a:Array.isArray(d.antworten)?d.antworten.map(String):[],c:Number(d.richtig),x:String(d.erklaerung||''),lektion:String(d.lektion||''),quelle:x.quelle,auszug:x.auszug||'',herkunft:x.herkunft||'',version:x.version||1}});
  const old=[];quizzesOf(tid).forEach(qz=>(Array.isArray(qz.questions)?qz.questions:[]).forEach((q,i)=>{if(!q)return;old.push({id:String(q.id||qz.id+'.'+i),test_id:tid,thema_id:String(q.thema||''),text:String(q.q||''),a:Array.isArray(q.a)?q.a.map(String):[],c:q.c,x:String(q.x||''),lektion:'',quelle:q.quelle||null,auszug:q.auszug||'',herkunft:q.herkunft||'',version:q.version||1,quiz:qz.id})}));
  return own.concat(old).filter(q=>okQ(q)&&(!th||q.thema_id===th));
}
const allFragen=()=>S.tests.reduce((a,t)=>a.concat(fragenOf(t.id)),[]);
// Lektionen in Lernpfad-Reihenfolge: erst nach Thema, dann nach Reihenfolge.
function lessonsOf(tid,th){const ths=themenOf(tid).map(x=>x.id),ti=id=>{const i=ths.indexOf(id);return i<0?999:i};return inhOf(tid,'lektion',th).sort((a,b)=>ti(a.thema_id)-ti(b.thema_id)||ord(a,b))}

/* Lernstand */
const LS0=()=>({v:1,lektionen:{},erkl:{},karten:{},fragen:{},sim:[],tage:[],spiele:{},blatt:{}});
function mergeLs(d){const o=LS0();d=d&&typeof d==='object'?d:{};for(const k in d)if(!has(o,k))o[k]=d[k];for(const k in o){const v=d[k];if(v!=null&&Array.isArray(v)===Array.isArray(o[k])&&typeof v===typeof o[k])o[k]=v}return o}
function lsOf(tid,uid){const r=S.lern.find(x=>x.test_id===tid&&x.user_id===uid);return mergeLs(r&&r.daten)}
function myLs(tid){let r=S.lern.find(x=>x.test_id===tid&&x.user_id===S.me.id);if(!r){r={test_id:tid,user_id:S.me.id,daten:{}};S.lern.push(r)}if(!r._m){r.daten=mergeLs(r.daten);r._m=1}return r.daten}
const lsT={};
function saveLs(tid){
  const ls=myLs(tid),d=ymd(today());if(!ls.tage.includes(d)){ls.tage.push(d);if(ls.tage.length>400)ls.tage=ls.tage.slice(-400);paintFlame()}
  clearTimeout(lsT[tid]);lsT[tid]=setTimeout(()=>lsFlush(tid),500);
}
/* Speichern: vorher den Stand vom Konto holen und zusammenführen, damit kein anderes Gerät überschrieben wird */
async function lsFlush(tid){
  clearTimeout(lsT[tid]);delete lsT[tid];
  try{
    let ls=myLs(tid);
    if(api.lernstand){const srv=await api.lernstand(S.me.id,tid).catch(()=>null);if(srv){ls=lsMerge(mergeLs(srv),ls);const r=S.lern.find(x=>x.test_id===tid&&x.user_id===S.me.id);if(r){r.daten=ls;r._m=1}}}
    await api.upsert('lernstand',{user_id:S.me.id,test_id:tid,daten:ls,updated_at:new Date().toISOString()},'user_id,test_id');syncFort(tid);
  }catch(e){toast('Dein Lernstand konnte gerade nicht gespeichert werden.')}
}
function lsMerge(a,b){
  const o=mergeLs(b),neuer=(x,y)=>String((x&&x.at)||'')>String((y&&y.at)||'');
  for(const k of ['lektionen','erkl','karten','fragen','blatt']){const A=a[k]||{};for(const id in A){if(!has(o[k],id)||neuer(A[id],o[k][id]))o[k][id]=A[id]}}
  const A=a.spiele||{};for(const id in A){const x=A[id],y=o.spiele[id];if(!y){o.spiele[id]=x;continue}
    o.spiele[id]=Object.assign({},neuer(x,y)?x:y,{best:Math.max(x.best||0,y.best||0),n:Math.max(x.n||0,y.n||0)})}
  o.tage=[...new Set((a.tage||[]).concat(o.tage||[]))].sort().slice(-400);
  const sk=x=>JSON.stringify(x);const seen=new Set(o.sim.map(sk));(a.sim||[]).forEach(x=>{if(!seen.has(sk(x))){o.sim.push(x);seen.add(sk(x))}});
  o.sim.sort((x,y)=>String(x.at).localeCompare(String(y.at)));
  return o;
}
// Beim Schließen oder Wechseln der App sofort speichern
const lsAlle=()=>{for(const tid of Object.keys(lsT))lsFlush(tid)};
window.addEventListener('pagehide',lsAlle);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')lsAlle()});
function flammen(){
  const set=new Set();S.lern.filter(r=>r.user_id===S.me.id).forEach(r=>{const t=r.daten&&r.daten.tage;if(Array.isArray(t))t.forEach(x=>set.add(x))});
  const d=today(),heute=set.has(ymd(d));if(!heute)d.setDate(d.getDate()-1);let n=0;while(set.has(ymd(d))){n++;d.setDate(d.getDate()-1)}
  return {n,heute};
}
const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.3.8 2.2 1.9 2.2 1.3 0 2-1 2-2.6 2.6 1.8 4.1 4.4 4.1 7.1A6.5 6.5 0 0 1 12 22a6.5 6.5 0 0 1-6.5-6.2C5.5 10.6 10.4 8 12 2z" fill="currentColor"/></svg>';
function flameHtml(){const f=flammen();return `<span class="flame${f.heute?' on':''}" id="flame" title="${f.n?f.n+(f.n===1?' Tag':' Tage')+' in Folge gelernt'+(f.heute?'':'. Lern heute, sonst geht die Serie verloren.'):'Lern heute, dann startet deine Serie.'}">${FLAME}<b>${f.n}</b></span>`}
function paintFlame(){const el=$('flame');if(el)el.outerHTML=flameHtml()}

/* Fortschritt pro Thema, fällige Karten, Fehler */
const kState=(ls,id)=>ls.karten[id]||null;
// Fällig = schon gelernt und Wiederholung ist dran. Neue Karten zählen extra.
function dueOf(tid,th){const ls=myLs(tid),t0=ymd(today());return inhOf(tid,'karte',th).filter(k=>{const s=kState(ls,k.id);return s&&(!s.due||s.due<=t0)})}
function newOf(tid,th){const ls=myLs(tid);return inhOf(tid,'karte',th).filter(k=>!kState(ls,k.id))}
function wrongOf(tid,th){const ls=myLs(tid);return fragenOf(tid,th).filter(q=>ls.fragen[q.id]&&ls.fragen[q.id].ok===false)}
function thProg(tid,th,ls){
  ls=ls||myLs(tid);const L=inhOf(tid,'lektion',th),K=inhOf(tid,'karte',th),F=fragenOf(tid,th),total=L.length+K.length+F.length;
  const done=L.filter(x=>ls.lektionen[x.id]).length+K.filter(x=>(kState(ls,x.id)||{}).box>=2).length+F.filter(q=>ls.fragen[q.id]&&ls.fragen[q.id].ok).length;
  return {done,total,pct:total?Math.round(done/total*100):0,lessons:L.length,lDone:L.filter(x=>ls.lektionen[x.id]).length};
}
function ring(p,c){const r=15.5,u=2*Math.PI*r;return `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="4"/>${p>0?`<circle cx="18" cy="18" r="${r}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(u*p/100).toFixed(1)} ${u.toFixed(1)}" transform="rotate(-90 18 18)"/>`:''}</svg>`}
const NOTE=p=>p>=.88?1:p>=.75?2:p>=.62?3:p>=.5?4:5;
// Cooked-Meter: wie viel ist noch offen im Verhältnis zu den Tagen bis zum Test?
function cooked(tid){
  const t=S.tests.find(x=>x.id===tid);if(!t)return null;const n=daysTo(t.date);if(n<0)return null;
  const p=progOf(tid),ls=myLs(tid),last=ls.sim[ls.sim.length-1];if(!p.total&&!last)return null;
  let r=p.total?p.pct/100:0;if(last)r=p.total?(r+last.r)/2:last.r;
  const druck=(1-r)/Math.max(n,1)*7,lv=r>=.9?0:druck<.35?1:druck<.7?2:druck<1.4?3:4;
  return {lv,label:['Chillig','Passt','Wird knapp','Cooked','Komplett cooked'][lv],txt:['Du bist bereit.','Du liegst gut im Plan.','Heute etwas tun.','Jetzt Gas geben.','Alles andere kann warten.'][lv]};
}
function cookHtml(tid){
  const c=cooked(tid);if(!c)return '';
  return `<div class="cook lv${c.lv}" title="Wie sehr bist du cooked?"><div class="cookb" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i${i<=c.lv?' class="on"':''}></i>`).join('')}</div><p><b>${c.label}</b><span>${c.txt}</span></p></div>`;
}


/* ---------- Klasse: wie weit sind die anderen? ----------
   Pro Person und Test eine kleine Zusammenfassung in "fortschritt" (Prozent, Lektionen, Karten, Serie). Der Lernstand selbst bleibt privat. */
const fortZeigen=()=>{if(S.fortZ!=null)return S.fortZ;const r=S.fort.find(x=>x.user_id===S.me.id);return r?r.zeigen!==false:true};
function myFort(tid){
  const ls=myLs(tid),f=flammen(),d=today();if(!f.heute)d.setDate(d.getDate()-1);
  return {user_id:S.me.id,test_id:tid,prozent:progOf(tid).pct,lektionen:Object.keys(ls.lektionen).length,karten:Object.values(ls.karten).filter(k=>k&&k.box>=2).length,serie:f.n,serie_bis:f.n?ymd(d):null,zeigen:fortZeigen()};
}
const fortT={};
function syncFort(tid){
  if(!S.me||!S.tests.some(t=>t.id===tid))return;
  const n=myFort(tid),o=S.fort.find(x=>x.user_id===S.me.id&&x.test_id===tid);
  if(o&&['prozent','lektionen','karten','serie','serie_bis','zeigen'].every(k=>String(o[k])===String(n[k])))return;
  clearTimeout(fortT[tid]);fortT[tid]=setTimeout(async()=>{try{n.updated_at=new Date().toISOString();await api.upsert('fortschritt',n,'user_id,test_id');S.fort=S.fort.filter(x=>!(x.user_id===S.me.id&&x.test_id===tid)).concat(n)}catch(e){}},800);
}
async function setFortZeigen(on){
  S.fortZ=on;
  const mine=S.fort.filter(x=>x.user_id===S.me.id);mine.forEach(x=>x.zeigen=on);
  try{if(mine.length)await api.upsert('fortschritt',mine.map(x=>({user_id:x.user_id,test_id:x.test_id,prozent:x.prozent,lektionen:x.lektionen,karten:x.karten,serie:x.serie,serie_bis:x.serie_bis,zeigen:on,updated_at:new Date().toISOString()})),'user_id,test_id');
    else S.tests.forEach(t=>syncFort(t.id));toast(on?'Die Klasse sieht jetzt deinen Fortschritt.':'Dein Fortschritt ist jetzt verborgen.')}catch(e){toast(errText(e))}
}
// Serie gilt nur, wenn zuletzt heute oder gestern gelernt wurde.
const serieOf=r=>{if(!r||!r.serie||!r.serie_bis)return 0;const d=today();d.setDate(d.getDate()-1);return String(r.serie_bis)>=ymd(d)?r.serie:0};
function klasseOf(tid){
  const ok=new Set(S.profiles.filter(p=>p.approved).map(p=>p.id));
  const rows=S.fort.filter(x=>x.test_id===tid&&x.user_id!==S.me.id&&ok.has(x.user_id)&&x.zeigen!==false).concat(myFort(tid));
  return rows.sort((a,b)=>b.prozent-a.prozent||serieOf(b)-serieOf(a)||nameOf(S.profiles.find(p=>p.id===a.user_id)).localeCompare(nameOf(S.profiles.find(p=>p.id===b.user_id))));
}
function klasseAvg(tid){const L=klasseOf(tid).filter(x=>x.user_id!==S.me.id);return L.length?Math.round(L.reduce((a,x)=>a+x.prozent,0)/L.length):null}
// Kleine Vorschau auf der Start-Seite: Gesichter der Klasse und dein Platz.
function kTeaser(tid){
  if(!progOf(tid).total&&klasseOf(tid).length<2)return '';
  const L=klasseOf(tid),me=L.findIndex(x=>x.user_id===S.me.id),av=klasseAvg(tid),h='#/test/'+encodeURIComponent(tid)+'/klasse';
  const faces=L.slice(0,4).map(x=>{const nm=nameOf(S.profiles.find(p=>p.id===x.user_id));return `<span class="avi${x.user_id===S.me.id?' du':''}">${esc(nm.slice(0,1).toUpperCase())}</span>`}).join('');
  return `<a class="kteaser" href="${h}"><span class="kfaces" aria-hidden="true">${faces}</span><span class="kt"><b>Wo steht die Klasse?</b><span>${L.length>1?`Du bist auf Platz ${me+1} von ${L.length}${av!=null?` · Schnitt ${av} %`:''}`:'Noch bist du allein am Berg.'}</span></span><span class="chevr" aria-hidden="true">→</span></a>`;
}
/* Der Berg: unten Start (0 %), oben der Test (100 %). Alle stehen links und rechts vom Weg auf der Höhe ihres Fortschritts. */
const BERG_H=1500,BERG_PAD=150;
const bergY=p=>BERG_PAD+(100-p)/100*(BERG_H-2*BERG_PAD);           // px von oben
const bergX=y=>50+14*Math.sin(y/230);                                  // Weg in % der Breite
function viewKlasse(t){
  const L=klasseOf(t.id),me=L.find(x=>x.user_id===S.me.id),rank=L.indexOf(me)+1,av=klasseAvg(t.id);
  // Weg als SVG (Breite 100, Höhe BERG_H)
  let d='';for(let y=BERG_H-BERG_PAD/2;y>bergY(100);y-=20)d+=(d?'L':'M')+bergX(y).toFixed(2)+' '+y;d+='L'+bergX(bergY(100)).toFixed(2)+' '+bergY(100);
  const yMe=bergY(me.prozent);
  const path=`<svg class="bweg" viewBox="0 0 100 ${BERG_H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
  const marks=[25,50,75].map(p=>{const y=bergY(p);return `<span class="bmark" style="top:${y}px;left:${bergX(y)}%">${p} %</span>`}).join('');
  // Plätze verteilen. Wer fast gleich weit ist, wird zu einer Gruppe zusammengefasst (sonst überlappen die Namen).
  // Pro Seite nur so viele Spuren, wie auf den Bildschirm passen.
  const W=Math.min(960,(document.getElementById('view')||document.body).clientWidth||window.innerWidth)-40,maxLane=Math.max(0,Math.floor((W/2-52-44)/80));
  const andere=L.filter(x=>x.user_id!==S.me.id).sort((a,b)=>a.prozent-b.prozent),gruppen=[];
  andere.forEach(x=>{const y=bergY(x.prozent),g=gruppen.find(g=>Math.abs(g.y-y)<40);if(g){g.L.push(x)}else gruppen.push({y,L:[x]})});
  const items=[{du:true,x:me,y:yMe}].concat(gruppen.map(g=>({L:g.L,y:bergY(g.L.reduce((a,b)=>a+b.prozent,0)/g.L.length)})));
  const last={},pos=[];
  items.forEach((it,i)=>{
    let slot=null;
    for(let k=0;k<(maxLane+1)*2&&slot==null;k++){const side=(k+i)%2?-1:1,lane=Math.floor(k/2),key=side+':'+lane,ys=last[key]||(last[key]=[]);if(ys.every(v=>Math.abs(v-it.y)>=(it.du?90:80))){slot={side,lane};ys.push(it.y)}}
    if(!slot){const side=i%2?-1:1,key=side+':0',ys=last[key]||(last[key]=[]);let y=it.y;while(ys.some(v=>Math.abs(v-y)<80))y-=80;ys.push(y);slot={side,lane:0};it.y=y}
    pos.push({...it,...slot});
  });
  const people=pos.map(({du,x,L:G,y,side,lane})=>{const off=52+lane*80,st=`style="top:${y}px;left:clamp(46px,calc(${bergX(y).toFixed(2)}% ${side<0?'-':'+'} ${off}px),calc(100% - 46px))"`;
    if(du||G.length===1){const xx=du?x:G[0],p=S.profiles.find(q=>q.id===xx.user_id),nm=nameOf(p),f=serieOf(xx);
      return `<div class="bp${du?' du':''}${side<0?' l':' r'}" ${du?'id="bergMe" ':''}${st} title="${esc(nm)}: ${xx.prozent} %"><span class="avi">${esc(nm.slice(0,1).toUpperCase())}</span><b>${du?'Du':esc(nm)}</b><small>${xx.prozent} %${f?` · ${FLAME}${f}`:''}</small></div>`}
    const nms=G.map(x=>nameOf(S.profiles.find(q=>q.id===x.user_id))),pr=[...new Set(G.map(x=>x.prozent))];
    return `<details class="bp grp${side<0?' l':' r'}" ${st}><summary title="${esc(nms.join(', '))}"><span class="avs">${nms.slice(0,3).map(n=>`<span class="avi">${esc(n.slice(0,1).toUpperCase())}</span>`).join('')}${G.length>3?`<span class="avi mehr">+${G.length-3}</span>`:''}</span><b>${G.length} Personen</b><small>${pr.length===1?pr[0]:Math.min(...pr)+' bis '+Math.max(...pr)} %</small></summary>
      <div class="gl">${G.map((x,j)=>`<span>${esc(nms[j])} <small>${x.prozent} %</small></span>`).join('')}</div></details>`}).join('');
  const yTop=bergY(100);
  return `<div class="bhead"><h2 class="lh2">Wo steht die Klasse?</h2><p class="hint">${L.length>1?`Platz ${rank} von ${L.length}${av!=null?` · Klasse im Schnitt ${av} %`:''}. Scroll nach oben, da sind die, die schon weiter sind.`:'Du bist die oder der Erste!'}</p></div>
  <div class="berg" style="height:${BERG_H}px">${path}
    <div class="bziel" style="top:${yTop}px;left:${bergX(yTop)}%"><span class="bflag" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg></span><b>${esc(t.subject)} ${esc(t.kind)}</b><small>${shortDate(t.date)} · 100 %</small></div>
    ${marks}
    <div class="bstart" style="top:${BERG_H-BERG_PAD/2+22}px;left:${bergX(BERG_H-BERG_PAD/2)}%">Start</div>
    ${people}
  </div>
  ${fortZeigen()?'':'<p class="hint">Du bist verborgen.</p>'}`;
}

/* Als Nächstes: fällige Karten, nächste Lektion, Fehler, Simulation */
function naechstes(tid){
  const base='#/test/'+encodeURIComponent(tid),ls=myLs(tid),due=dueOf(tid),L=lessonsOf(tid),nl=L.find(l=>!ls.lektionen[l.id]),fe=wrongOf(tid),fr=fragenOf(tid);
  if(due.length>=5)return {k:'Wiederholen',t:`${due.length} Karten sind fällig`,b:'Karten wiederholen',h:base+'/ueben/karten'};
  if(nl){const th=thOf(nl.thema_id),i=L.indexOf(nl);return {k:th?th.titel:'Lektion',t:nl.titel||'Lektion '+(i+1),b:ls.lektionen&&Object.keys(ls.lektionen).length?'Weiterlernen':'Los geht’s',h:base+'/lektion/'+encodeURIComponent(nl.id),c:th?thCol(th.id):''}}
  if(fe.length)return {k:'Fehler ausbessern',t:`${fe.length} ${fe.length===1?'Frage':'Fragen'} zuletzt falsch`,b:'Fehler üben',h:base+'/ueben/quiz/fehler'};
  const neu=newOf(tid);if(neu.length)return {k:'Karteikarten',t:`${neu.length} neue Karten`,b:'Karten lernen',h:base+'/ueben/karten'};
  if(fr.length>=3)return {k:'Testsimulation',t:'Probier den Ernstfall',b:'Simulation starten',h:base+'/sim'};
  if(due.length)return {k:'Wiederholen',t:`${due.length} ${due.length===1?'Karte ist':'Karten sind'} fällig`,b:'Karten wiederholen',h:base+'/ueben/karten'};
  const m=matsOf(tid).find(x=>!myDone(x.id));
  if(m)return {k:'Material',t:m.title||'Lernmaterial ansehen',b:'Ansehen',h:base+'/themen'};
  return null;
}

/* "Im Forum fragen": Knopf mit Zähler und Bezugs-Box */
function askBtn(rid){
  const n=S.posts.filter(p=>p.inhalt_id===rid).length,r=esc(rid);
  return `<span class="ask">${n?`<button class="askn" type="button" data-act="askn" data-ref="${r}" aria-expanded="false" title="Schon ${n} ${n===1?'Beitrag':'Beiträge'} im Forum">💬 ${n}</button>`:''}<button class="askb" type="button" data-act="noteref" data-ref="${r}">Notiz</button><button class="askb" type="button" data-act="askki" data-ref="${r}">KI fragen</button><button class="askb" type="button" data-act="ask" data-ref="${r}">Im Forum fragen</button></span>`;
}
function askList(rid){
  const ps=S.posts.filter(p=>p.inhalt_id===rid).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  return `<div class="askl"><p class="hint">Schon gefragt:</p>${ps.map(p=>`<a href="#/post/${esc(p.id)}">${esc(p.title)}<span>${ccount(p.id)} ${ccount(p.id)===1?'Antwort':'Antworten'}</span></a>`).join('')}<button class="lnk" type="button" data-act="ask" data-ref="${esc(rid)}">Trotzdem neu fragen</button></div>`;
}
function bezugFor(rid){
  const [base,frag]=String(rid).split('#'),q=allFragen().find(x=>x.id===base),it=S.inhalte.find(x=>x.id===base);
  if(!q&&!it)return null;
  const tid=q?q.test_id:it.test_id,t=S.tests.find(x=>x.id===tid),thid=q?q.thema_id:it.thema_id,th=thOf(thid),src=q||it;
  const T='#/test/'+encodeURIComponent(tid),qu=src.quelle&&typeof src.quelle==='object'&&src.quelle.bezeichnung?{bezeichnung:String(src.quelle.bezeichnung),stelle:String(src.quelle.stelle||''),link:safeUrl(src.quelle.link)}:{bezeichnung:'quelle unbekannt',stelle:'',link:''};
  const b={inhalt_id:rid,version:src.version||1,herkunft:src.herkunft||'',quelle:qu,auszug:String(src.auszug||''),typ:'',text:'',pfad:[t?t.title:'',th?th.titel:''],link:''};
  if(q){b.typ='frage';b.text=q.text;b.optionen=q.a;b.richtig=q.a[q.c];b.erklaerung=q.x;b.pfad.push('Frage');b.link=T+'/stelle/'+encodeURIComponent(q.id)}
  else if(it.typ==='lektion'){
    if(frag&&/^p\d+$/.test(frag)){const i=+frag.slice(1);b.typ='aussage';b.text=parasOf(it.text)[i]||'';b.pfad.push((it.titel||'Lektion')+', Absatz '+(i+1));b.link=T+'/lektion/'+encodeURIComponent(it.id)+'/'+frag}
    else{b.typ='lektion';b.text=(it.titel||'Lektion')+(frag==='video'?' (Video)':'');b.pfad.push(it.titel||'Lektion');b.link=T+'/lektion/'+encodeURIComponent(it.id)}
  }else if(it.typ==='spiel'){b.typ='spiel';b.text=(it.titel||'Spiel')+': '+it.text;b.pfad.push('Spiel');b.link=T+'/ueben/spiel/'+encodeURIComponent(it.id)
  }else{b.typ=it.typ;b.text=it.text;if(it.typ==='karte')b.rueckseite=String(D(it).rueckseite||'');b.pfad.push(it.typ==='karte'?'Karteikarte':it.titel||'Aussage');b.link=T+'/stelle/'+encodeURIComponent(it.id)}
  return b;
}
const safeLink=l=>/^#\/test\/[^\s"'<>]+$/.test(String(l||''))?String(l):'';
function bezugBox(b,opt){
  if(!b||typeof b!=='object')return '';opt=opt||{};
  const link=safeLink(b.link),path=(Array.isArray(b.pfad)?b.pfad:[]).filter(Boolean).map(x=>esc(x)).join(' → ');
  const q=b.quelle&&typeof b.quelle==='object'?b.quelle:{},ql=safeUrl(q.link),opts=Array.isArray(b.optionen)?b.optionen:[];
  const cur=opt.check?bezugFor(b.inhalt_id):null,changed=cur&&String(cur.version)!==String(b.version);
  const her=b.herkunft==='ki'?'Von der KI erstellt':b.herkunft==='material'?'Aus dem Originalmaterial':'Herkunft unbekannt';
  return `<div class="bz"><p class="bzp">${link?`<a href="${esc(link)}">${path}</a>`:path}</p>
  <p class="bzt">${esc(b.text)}</p>
  ${opts.length?`<ol class="bzo">${opts.map(o=>`<li${String(o)===String(b.richtig)?' class="ok"':''}>${esc(o)}${String(o)===String(b.richtig)?' <b>✓ richtig</b>':''}</li>`).join('')}</ol>`:''}
  ${b.rueckseite?`<p class="bzx"><b>Rückseite:</b> ${esc(b.rueckseite)}</p>`:''}
  ${b.erklaerung?`<p class="bzx"><b>Erklärung:</b> ${esc(b.erklaerung)}</p>`:''}
  ${changed?`<p class="bzc">Dieser Inhalt wurde seitdem geändert (Version ${esc(b.version)} → ${esc(cur.version)}).</p>`:''}
  <details class="bzq"><summary>Quelle anzeigen</summary><p><b>Quelle:</b> ${esc(q.bezeichnung||'quelle unbekannt')}${q.stelle?', '+esc(q.stelle):''}${ql?` · <a href="${esc(ql)}" target="_blank" rel="noopener noreferrer">${esc(host(ql)||'Link')}</a>`:''}</p>${b.auszug?`<blockquote>${esc(b.auszug)}</blockquote>`:''}<p class="hint">${her} · ID ${esc(b.inhalt_id)} · Version ${esc(b.version)}</p></details>
  ${link&&opt.jump?`<div class="row" style="margin-top:4px"><a class="btn sm ghost" href="${esc(link)}">Zur Stelle springen</a></div>`:''}</div>`;
}
/* KI direkt fragen (ohne Forum): öffnet den KI-Reiter mit passendem Test/Thema und schickt die Frage ab */
function startKi(rid){
  const b=bezugFor(rid);if(!b){toast('Dieser Inhalt wurde nicht gefunden.');return}
  const base=String(rid).split('#')[0],src=S.inhalte.find(x=>x.id===base)||allFragen().find(x=>x.id===base)||{};
  const tx=String(b.text||'').slice(0,500);
  S.kiPending=b.typ==='karte'?`Erklär mir kurz: „${tx}“ = „${String(b.rueckseite||'').slice(0,200)}“`
    :b.typ==='frage'?`Erklär mir diese Frage: „${tx}“ Richtige Antwort: ${String(b.richtig||'').slice(0,200)}`
    :`Erklär mir das einfacher: „${tx}“`;
  location.hash='#/ki/'+encodeURIComponent(src.test_id||'')+(src.thema_id?'/'+encodeURIComponent(src.thema_id):'');
}

/* ---------- Notizen: eigene Notizen pro Test, nach Thema geordnet ----------
   Hinzufügen: im Reiter schreiben, bei Inhalten "Notiz" tippen, bei KI-Antworten "Zu Notizen",
   oder Text markieren und auf "+ Notiz" tippen. Nur für einen selbst sichtbar (Tabelle notizen). */
const notesOf=tid=>(S.notes||[]).filter(n=>n.test_id===tid);
const NOTE_ICO={eigen:'✎',markiert:'❝',ki:'✦',karte:'▣',frage:'?',aussage:'¶',lektion:'¶',spiel:'▶'};
const NOTE_LAB={eigen:'Eigene Notiz',markiert:'Markiert',ki:'KI-Antwort',karte:'Karteikarte',frage:'Frage',aussage:'Lektion',lektion:'Lektion',spiel:'Spiel'};
async function addNote(o){
  const tid=o.tid;if(!tid||!S.tests.some(t=>t.id===tid)){toast('Kein Test zum Speichern gefunden.');return null}
  const text=String(o.text||'').trim().slice(0,8000);if(!text)return null;
  const row={test_id:tid,thema_id:o.thema||null,text,quelle:o.quelle||{typ:'eigen'},wichtig:!!o.wichtig};
  const tmp=Object.assign({id:'tmp-'+Date.now(),user_id:S.me.id,created_at:new Date().toISOString(),updated_at:new Date().toISOString()},row);
  S.notes=S.notes||[];S.notes.push(tmp);
  try{const r=await api.insert('notizen',row);Object.assign(tmp,r);if(!o.still)noteToast(tid);return tmp}
  catch(e){S.notes=S.notes.filter(x=>x!==tmp);toast(errText(e));return null}
}
function noteToast(tid){const t=$('toast');t.innerHTML=`Zu Notizen hinzugefügt. <a href="#/test/${encodeURIComponent(tid)}/notizen">Ansehen</a>`;clearTimeout(tt);tt=setTimeout(()=>{t.textContent=''},4500)}
async function updNote(id,patch){const n=(S.notes||[]).find(x=>x.id===id);if(!n)return;const old=Object.assign({},n);Object.assign(n,patch,{updated_at:new Date().toISOString()});
  try{await api.update('notizen',id,Object.assign({},patch,{updated_at:n.updated_at}))}catch(e){Object.assign(n,old);toast(errText(e));route()}}
async function delNote(id){const n=(S.notes||[]).find(x=>x.id===id);if(!n)return;S.notes=S.notes.filter(x=>x!==n);route();
  try{await api.remove('notizen',id)}catch(e){S.notes.push(n);toast(errText(e));route()}}
// Test und Thema zur aktuellen Seite (für markierten Text)
function noteCtx(){
  const p=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch(e){return x}});
  if(p[0]==='ki'&&p[1])return {tid:p[1],thema:p[2]||null,titel:'KI-Chat'};
  if(p[0]!=='test'||!p[1])return null;
  const tid=p[1];let thema=null,titel='';
  if(p[2]==='lektion'&&p[3]){const l=S.inhalte.find(x=>x.id===p[3]);if(l){thema=l.thema_id||null;titel=l.titel||'Lektion'}}
  else if(p[2]==='themen'&&p[3]){thema=p[3];titel=(thOf(p[3])||{}).titel||''}
  else if(p[2]==='notizen')return null;
  return {tid,thema,titel};
}
function noteFromRef(rid){
  const b=bezugFor(rid);if(!b){toast('Dieser Inhalt wurde nicht gefunden.');return}
  const base=String(rid).split('#')[0],src=S.inhalte.find(x=>x.id===base)||allFragen().find(x=>x.id===base)||{};
  let text=String(b.text||'');
  if(b.typ==='karte')text=`**${text}** = ${b.rueckseite||''}`;
  else if(b.typ==='frage')text=`**${text}**\nRichtig: ${b.richtig||''}${b.erklaerung?'\n'+b.erklaerung:''}`;
  addNote({tid:src.test_id,thema:src.thema_id||null,text,quelle:{typ:b.typ||'aussage',titel:b.typ==='aussage'||b.typ==='lektion'||b.typ==='spiel'?String((b.pfad||[])[2]||''):'',link:safeLink(b.link)}});
}
function noteMd(s){return fmtAi(String(s||''))}
function noteCard(n){
  const q=n.quelle&&typeof n.quelle==='object'?n.quelle:{typ:'eigen'},typ=NOTE_LAB[q.typ]?q.typ:'eigen',link=safeLink(q.link);
  const src=`<span class="nsrc">${NOTE_ICO[typ]} ${esc(NOTE_LAB[typ])}${q.titel?' · '+esc(q.titel):''}</span>`;
  return `<article class="note${n.wichtig?' wichtig':''}" data-id="${esc(n.id)}">
    <div class="ntext">${noteMd(n.text)}</div>
    <div class="nfoot">${link?`<a href="${esc(link)}">${src}</a>`:src}<span class="ndate">${esc(ago(n.updated_at||n.created_at))}</span>
      <span class="nacts"><button type="button" class="ib${n.wichtig?' on':''}" data-act="nstar" data-id="${esc(n.id)}" aria-pressed="${n.wichtig}" aria-label="Wichtig" title="Wichtig">★</button><button type="button" class="ib" data-act="nedit" data-id="${esc(n.id)}" aria-label="Bearbeiten" title="Bearbeiten">✎</button><button type="button" class="ib" data-act="ncopy" data-id="${esc(n.id)}" aria-label="Kopieren" title="Kopieren">⧉</button><button type="button" class="ib del" data-act="ndel" data-id="${esc(n.id)}" aria-label="Löschen" title="Löschen">✕</button></span></div>
  </article>`;
}
function viewNotizen(t,filt){
  const T='#/test/'+encodeURIComponent(t.id),all=notesOf(t.id),ths=themenOf(t.id);
  let L=all.slice().sort((a,b)=>String(b.updated_at||b.created_at).localeCompare(String(a.updated_at||a.created_at)));
  if(filt==='wichtig')L=L.filter(n=>n.wichtig);else if(filt&&filt!=='alle')L=L.filter(n=>(n.thema_id||'')===(filt==='allgemein'?'':filt));
  const used=ths.filter(th=>all.some(n=>n.thema_id===th.id)),hasAllg=all.some(n=>!n.thema_id||!ths.some(th=>th.id===n.thema_id));
  const chip=(k,l,n)=>`<a class="chip" href="${T}/notizen/${encodeURIComponent(k)}" aria-pressed="${(filt||'alle')===k}">${esc(l)}${n!=null?` <small>${n}</small>`:''}</a>`;
  const chips=chip('alle','Alle',all.length)+chip('wichtig','★ Wichtig',all.filter(n=>n.wichtig).length)+used.map(th=>chip(th.id,th.titel,all.filter(n=>n.thema_id===th.id).length)).join('')+(hasAllg&&used.length?chip('allgemein','Allgemein'):'');
  // nach Thema gruppieren (Reihenfolge der Themen), Wichtiges zuerst
  const groups=[];const byT=new Map();
  L.forEach(n=>{const k=ths.some(th=>th.id===n.thema_id)?n.thema_id:'';if(!byT.has(k))byT.set(k,[]);byT.get(k).push(n)});
  ths.forEach(th=>{if(byT.has(th.id))groups.push([th.titel,byT.get(th.id)])});if(byT.has(''))groups.push(['Allgemein',byT.get('')]);
  groups.forEach(g=>g[1].sort((a,b)=>(b.wichtig?1:0)-(a.wichtig?1:0)));
  const selTh=filt&&filt!=='alle'&&filt!=='wichtig'&&filt!=='allgemein'?filt:'';
  return `<div class="nwrap"><aside class="nside">
  <form id="fNote" class="ncompose" autocomplete="off" data-test="${esc(t.id)}">
    <label class="sr" for="noteIn">Neue Notiz</label><textarea id="noteIn" rows="2" maxlength="8000" placeholder="Notiz schreiben … (**fett** geht auch)"></textarea>
    <div class="nrow">${ths.length?`<label class="sr" for="noteTh">Thema</label><select id="noteTh"><option value="">Ohne Thema</option>${ths.map(th=>`<option value="${esc(th.id)}"${selTh===th.id?' selected':''}>${esc(th.titel)}</option>`).join('')}</select>`:''}<label class="nwi"><input type="checkbox" id="noteWi"${filt==='wichtig'?' checked':''}> ★ Wichtig</label><button class="btn hl sm">Speichern</button></div>
  </form>
  ${all.length?`<div class="ntools"><label class="sr" for="noteQ">Notizen durchsuchen</label><input id="noteQ" type="search" placeholder="Suchen …" autocomplete="off"><button type="button" class="btn sm ghost" data-act="ncopyall" data-id="${esc(t.id)}" title="Alle Notizen kopieren">⧉ <span class="lg">Alle kopieren</span><span class="mo">Kopieren</span></button><button type="button" class="btn sm ghost" data-act="nki" data-id="${esc(t.id)}" title="Mit KI zusammenfassen">${KI_ICO} <span class="lg">Zusammenfassen</span><span class="mo">KI</span></button></div>
  <div class="chips nchips">${chips}</div>`:''}</aside>
  <div id="noteList" class="nmain">${groups.length?groups.map(([h,ns])=>`<section class="ngrp"><h3>${esc(h)} <small>${ns.length}</small></h3>${ns.map(noteCard).join('')}</section>`).join(''):`<div class="nleer"><p><b>${all.length?'Hier ist nichts.':'Noch keine Notizen.'}</b></p>${all.length?'':`<p>So kommt etwas hinein:</p><ul><li>Oben eine eigene Notiz schreiben.</li><li>In einer Lektion Text <b>markieren</b> und auf <b>+ Notiz</b> tippen.</li><li>Bei Karteikarten, Fragen und Absätzen auf <b>Notiz</b> tippen.</li><li>Unter einer KI-Antwort auf <b>Zu Notizen</b> tippen.</li></ul>`}</div>`}</div>
  </div>`;
}
function noteText(n){return String(n.text||'').replace(/\*\*([^*]+)\*\*/g,'$1')}
function noteAct(a,b){
  const id=b.dataset.id,n=(S.notes||[]).find(x=>x.id===id);
  if(a==='nstar'&&n){updNote(id,{wichtig:!n.wichtig});route()}
  else if(a==='ndel'&&n){if(b.dataset.armed){delNote(id)}else{b.dataset.armed='1';b.textContent='Löschen?';b.classList.add('armed');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='✕';b.classList.remove('armed')}},4000)}}
  else if(a==='ncopy'&&n){navigator.clipboard&&navigator.clipboard.writeText(noteText(n)).then(()=>toast('Kopiert.'),()=>toast('Kopieren ging nicht.'))}
  else if(a==='nedit'&&n){const c=b.closest('.note');c.classList.add('edit');c.querySelector('.ntext').outerHTML=`<form class="nedit" data-id="${esc(id)}"><textarea rows="4" maxlength="8000">${esc(n.text)}</textarea><div class="nrow"><button class="btn hl sm">Speichern</button><button class="btn sm ghost" type="button" data-act="nabbr">Abbrechen</button></div></form>`;const ta=c.querySelector('textarea');ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}
  else if(a==='nabbr')route();
  else if(a==='ncopyall'){const ns=notesOf(id),ths=themenOf(id);const out=[...ths.map(th=>[th.titel,ns.filter(n=>n.thema_id===th.id)]),['Allgemein',ns.filter(n=>!ths.some(th=>th.id===n.thema_id))]].filter(g=>g[1].length).map(([h,l])=>h+'\n'+l.map(n=>(n.wichtig?'★ ':'- ')+noteText(n).replace(/\n/g,'\n  ')).join('\n')).join('\n\n');
    navigator.clipboard&&navigator.clipboard.writeText(out).then(()=>toast('Alle Notizen kopiert.'),()=>toast('Kopieren ging nicht.'))}
  else if(a==='nki'){const ns=notesOf(id);if(!ns.length)return;const txt=ns.map(n=>'- '+noteText(n)).join('\n').slice(0,3500);S.kiPending='Fasse meine Notizen kurz und übersichtlich zusammen, ordne sie nach Themen und ergänze, was für den Test noch fehlt:\n'+txt;location.hash='#/ki/'+encodeURIComponent(id)}
  else if(a==='noteref')noteFromRef(b.dataset.ref);
  else if(a==='kinote'){const k=b.dataset.k,i=+b.dataset.i,m=(S.ki[k]||[])[i];if(!m)return;const [tid,th]=k.slice(3).split('|');
    if(!tid){toast('Wähl oben im KI-Chat einen Test, dann kann die Antwort zu dessen Notizen.');return}
    const q=(S.ki[k]||[])[i-1];addNote({tid,thema:th||null,text:m.content,quelle:{typ:'ki',titel:q&&q.role==='user'?String(q.content).slice(0,80):'',link:''}}).then(r=>{if(r){b.textContent='✓ In Notizen';b.disabled=true}})}
}
// Markierten Text als Notiz: kleiner Knopf unter der Markierung
(()=>{let btn=null,tm=null;
  const hide=()=>{if(btn)btn.hidden=true};
  let hT=null;const show=()=>{const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount){clearTimeout(hT);hT=setTimeout(hide,450);return}clearTimeout(hT);
    const txt=String(sel).trim();if(txt.length<3){hide();return}
    const r=sel.getRangeAt(0),host=r.commonAncestorContainer.nodeType===1?r.commonAncestorContainer:r.commonAncestorContainer.parentElement;
    if(!host||!host.closest('#view')||host.closest('textarea,input,.nwrap,form')){hide();return}
    const ctx=noteCtx();if(!ctx){hide();return}
    if(!btn){btn=document.createElement('button');btn.type='button';btn.className='selnote';btn.innerHTML='<b>+</b> Zu Notizen';document.body.appendChild(btn);
      btn.addEventListener('pointerdown',e=>e.preventDefault());
      btn.addEventListener('click',()=>{const t=btn._txt,c=btn._ctx;if(!t||!c)return;
        addNote({tid:c.tid,thema:btn._th||c.thema,text:t,quelle:{typ:'markiert',titel:c.titel,link:/^#\/test\//.test(location.hash)?location.hash:''}});try{getSelection().removeAllRanges()}catch(e){}btn._txt='';hide()})}
    btn._txt=txt;btn._ctx=ctx;btn._th=host2thema();
    btn.hidden=false;
    // Touch (iPhone/iPad): fest unten über der Leiste, damit das Kopieren-Menü des Systems ihn nie verdeckt.
    if(matchMedia('(pointer:coarse)').matches){btn.classList.add('unten');const ln=document.querySelector('.lnav'),lh=ln&&getComputedStyle(ln).position==='fixed'?ln.getBoundingClientRect().height:0;btn.style.left='';btn.style.top='';btn.style.bottom=(lh+14)+'px';return}
    const rc=r.getBoundingClientRect(),bw=btn.offsetWidth||90;btn.style.left=Math.max(8,Math.min(innerWidth-bw-8,rc.left+rc.width/2-bw/2))+'px';
    const above=rc.top-48,top=above>70?above:Math.min(innerHeight-60,rc.bottom+10);btn.style.top=top+'px'};
  const host2thema=()=>{const sel=getSelection();if(!sel||!sel.rangeCount)return null;const n=sel.getRangeAt(0).startContainer,el=n.nodeType===1?n:n.parentElement,d=el&&el.closest('[data-thema]');return d?d.dataset.thema:null};
  document.addEventListener('selectionchange',()=>{clearTimeout(tm);tm=setTimeout(show,250)});
  addEventListener('scroll',()=>{if(btn&&!btn.hidden)show()},{passive:true});
  addEventListener('hashchange',hide);
})();

function startAsk(rid){
  const b=bezugFor(rid);if(!b){toast('Dieser Inhalt wurde nicht gefunden.');return}
  S.askRef=b;S.newPost=true;const t=S.tests.find(x=>x.id===(S.inhalte.find(x=>x.id===String(rid).split('#')[0])||allFragen().find(x=>x.id===String(rid).split('#')[0])||{}).test_id);S.askSubj=t?t.subject:'Allgemein';
  if(location.hash==='#/forum')route();else location.hash='#/forum';
}

/* Ansicht */
function lnav(tid,cur){
  const T='#/test/'+encodeURIComponent(tid),hasTh=themenOf(tid).length||matsOf(tid).length,hasU=inhOf(tid,'karte').length||fragenOf(tid).length||spOf(tid).length,hasS=fragenOf(tid).length>=3;
  const I={notizen:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h5"/>',start:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',themen:'<path d="M4 5h16M4 12h16M4 19h10"/>',ueben:'<rect x="4" y="6" width="13" height="14" rx="2"/><path d="M8 3h11a1 1 0 0 1 1 1v12"/>',sim:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',klasse:'<path d="M3 20l6-10 4 6 3-4 5 8z"/><path d="M9 10V4l4 2-4 2"/>',shorties:'<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 9v6l4.5-3z"/>'};
  const L=[['start','Start',T],hasTh&&['themen','Themen',T+'/themen'],hasU&&['ueben','Üben',T+'/ueben'],shPool().some(x=>x.tid===tid)&&['shorties','Shorties',T+'/shorties'],['notizen','Notizen',T+'/notizen'],hasS&&['sim','Testsimulation',T+'/sim'],(progOf(tid).total||klasseOf(tid).length>1)&&['klasse','Klasse',T+'/klasse']].filter(Boolean);
  return `<nav class="lnav" aria-label="Lernbereich">${L.map(([k,l,h])=>`<a href="${h}" data-k="${k}"${cur===k?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg><span>${k==='sim'?'<span class="lg">Testsimulation</span><span class="mo">Simulation</span>':l}</span></a>`).join('')}</nav>`;
}
function viewTest(v,id,tab,a1,a2){
  const t=S.tests.find(x=>x.id===id);
  if(!t){v.innerHTML=`<section class="band"><div class="wrap narrow"><a class="back" href="#/">← Alle Tests</a><p class="empty">Diesen Test gibt es nicht mehr.</p></div></section>`;return}
  if(tab!=='sim')stopSim();
  if(!(tab==='ueben'&&a1==='spiel'))stopSp();
  const cur=tab==='lektion'?'themen':tab==='stelle'?'':tab||'start',n=daysTo(t.date),p=progOf(id);
  const head=`<section class="lhead" style="--c:${col(t.subject)}"><div class="wrap narrow"><a class="back" href="#/">← Alle Tests</a>
    <div class="lht"><div><h1>${esc(t.title)}</h1>
    <p class="tmeta"><span>${esc(t.subject)} · ${esc(t.kind)}</span><span class="left${n>=0&&n<=3?' soon':''}">${n>=0?leftTxt(n):'vorbei'}</span>${p.total?`<span>${p.pct} %</span>`:''}</p></div>
</div>${lnav(id,cur)}</div></section>`;
  if(tab==='shorties'){
    const g=a1==='gemerkt';let L=shList(g?'gemerkt':id);if(g)L=L.filter(x=>x.tid===id);
    if(a1&&!g){const i=L.findIndex(x=>x.sid===a1);if(i>0){L=L.slice();const [x]=L.splice(i,1);L.unshift(x)}}
    const T='#/test/'+encodeURIComponent(id);
    v.innerHTML=`<section class="lhead slim"><div class="wrap narrow">${lnav(id,'shorties')}</div></section>`+shSection(L,`<a class="chip" href="${T}/shorties" aria-pressed="${!g}">Alle</a><a class="chip" href="${T}/shorties/gemerkt" aria-pressed="${g}">Gemerkt</a>`,g?'Du hast in diesem Test noch nichts gemerkt.':'Für diesen Test gibt es noch keine Shorties.',true);
    shFit();shObserve();syncFort(id);return;
  }
  let body='';
  if(tab==='lektion')body=viewLesson(t,a1,a2);
  else if(tab==='themen')body=a1?viewThema(t,a1):viewThemen(t);
  else if(tab==='ueben')body=viewUeben(t,a1,a2);
  else if(tab==='sim')body=viewSim(t);
  else if(tab==='stelle')body=viewStelle(t,a1);
  else if(tab==='klasse')body=viewKlasse(t);
  else if(tab==='notizen')body=viewNotizen(t,a1);
  else if(tab==='blatt')body=viewBlatt(t,a1);
  else body=viewLStart(t);
  v.innerHTML=(tab==='lektion'||tab==='notizen'||tab==='blatt'||(tab==='ueben'&&a1)||(tab==='themen'&&a1)?`<section class="lhead slim"><div class="wrap narrow">${lnav(id,cur)}</div></section>`:head)+`<section class="band lbody"><div class="wrap narrow">${body}</div></section>`;
  if(tab==='ueben'&&a1==='quiz'&&String(a2||'').startsWith('alt:')){renderQuizSel();renderPlayer()}
  if(tab==='lektion'&&a2&&/^p\d+$/.test(a2)){const el=$('para-'+a2);if(el){el.classList.add('hit');setTimeout(()=>el.scrollIntoView({behavior:smooth(),block:'center'}),60)}}
  if(tab==='sim')tickSim();
  if(tab==='ueben'&&a1==='spiel'&&!spT)tickSp();
  if(tab==='klasse')requestAnimationFrame(()=>{const m=$('bergMe');if(m)m.scrollIntoView({block:'center'})});
  syncFort(id);
}
function thCard(t,th){
  const pr=thProg(t.id,th.id),c=thCol(th.id),due=dueOf(t.id,th.id).length;
  return `<a class="thc" href="#/test/${encodeURIComponent(t.id)}/themen/${encodeURIComponent(th.id)}" style="--c:${c}">${ring(pr.pct,c)}<span class="thci"><b>${esc(th.titel)}</b><span>${pr.lessons?`${pr.lDone} von ${pr.lessons} Lektionen`:pr.total?pr.pct+' %':'noch leer'}${due?` · ${due} Karten fällig`:''}</span></span><span class="thcp">${pr.pct} %</span></a>`;
}
/* ---------- Übersichtsblatt als Pinnwand mit Notizzetteln (Inhalt typ "blatt") ---------- */
// "# Titel | immer|oft|selten|info | Hinweis" Abschnitt, "- " Merkzettel, "= Frage => Antwort" Zettel zum Umdrehen, "! " Achtung-Zettel, **fett**.
const blattOf=tid=>inhOf(tid,'blatt')[0]||null;
const BL_LV={immer:'Kommt sicher',oft:'Kommt oft',selten:'Kam schon',info:'Gut zu wissen'};
const blKey=(ti,t)=>{let h=0;const x=ti+'|'+t;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return 'b'+(h>>>0).toString(36)};
function blattParse(text){const secs=[];let cur=null;
  for(const raw of String(text||'').split('\n')){const l=raw.trim();if(!l)continue;
    if(l.startsWith('# ')){const [ti,lv,info]=l.slice(2).split('|').map(x=>x.trim());cur={ti,lv:BL_LV[lv]?lv:'info',info:info||'',it:[]};secs.push(cur);continue}
    if(!cur){cur={ti:'',lv:'info',info:'',it:[]};secs.push(cur)}
    let it;
    if(l.startsWith('= ')){const k=l.indexOf('=>');it=k<0?{k:'merk',t:l.slice(2)}:{k:'row',a:l.slice(2,k).trim(),b:l.slice(k+2).trim()}}
    else if(l.startsWith('! '))it={k:'warn',t:l.slice(2)};
    else it={k:'merk',t:l.replace(/^-\s*/,'')};
    it.id=blKey(cur.ti,it.a||it.t);cur.it.push(it)}
  return secs}
const blFmt=s=>chem(esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'));
const blDone=(tid,id)=>!!((myLs(tid).blatt||{})[id]||{}).ok;
function blSet(tid,id,ok){const ls=myLs(tid);ls.blatt=ls.blatt||{};ls.blatt[id]={ok:ok?1:0,at:new Date().toISOString()};saveLs(tid)}
function blStats(tid,secs){const all=secs.flatMap(x=>x.it.filter(i=>i.k!=='warn'));return {n:all.length,ok:all.filter(i=>blDone(tid,i.id)).length}}
function blattCard(t){const b=blattOf(t.id);if(!b)return '';const secs=blattParse(b.text),st=blStats(t.id,secs),pc=st.n?Math.round(st.ok/st.n*100):0;
  return `<a class="blcard" href="#/test/${encodeURIComponent(t.id)}/blatt"><span class="blmini" aria-hidden="true"><i></i><i></i><i></i></span><span class="bltx"><b>Spickzettel-Pinnwand</b><small>Das kommt sicher · ${st.ok} von ${st.n} Zetteln kannst du</small><span class="blbar"><i style="width:${pc}%"></i></span></span><span class="blgo">→</span></a>`}
function blNote(tid,it,i){const done=blDone(tid,it.id),rot=[-2.2,1.6,-1,2.4,-1.8,1.1,-.6,2][i%8],col=['ge','ro','mi','bl','or','li'][i%6];
  if(it.k==='warn')return `<div class="zet warn" style="--r:${rot}deg"><span class="ztag">Achtung!</span><p>${blFmt(it.t)}</p></div>`;
  if(it.k==='merk')return `<div class="zet merk c-${col}${done?' ok':''}" style="--r:${rot}deg"><span class="ztag">Merke</span><p>${blFmt(it.t)}</p><button class="zok" type="button" data-act="blok" data-id="${it.id}" aria-pressed="${done}">${done?'✓ Kann ich':'Kann ich'}</button></div>`;
  return `<div class="zet flip c-${col}${done?' ok':''}" style="--r:${rot}deg" data-act="blflip" role="button" tabindex="0" aria-label="Zettel umdrehen"><div class="zin">
    <div class="zf"><span class="ztag">?</span><p>${blFmt(it.a)}</p><small>Tippen zum Umdrehen</small></div>
    <div class="zb"><p>${blFmt(it.b)}</p><button class="zok" type="button" data-act="blok" data-id="${it.id}" aria-pressed="${done}">${done?'✓ Kann ich':'Kann ich'}</button></div></div></div>`}
function viewBlatt(t,filt){const b=blattOf(t.id);if(!b)return '<p class="empty">Für diesen Test gibt es noch kein Übersichtsblatt.</p>';
  const secs=blattParse(b.text),st=blStats(t.id,secs),pc=st.n?Math.round(st.ok/st.n*100):0,T='#/test/'+encodeURIComponent(t.id)+'/blatt';
  const f=filt==='sicher'?'sicher':filt==='offen'?'offen':'alle';
  const show=secs.map((x,si)=>({...x,si,it:f==='offen'?x.it.filter(i=>i.k==='warn'||!blDone(t.id,i.id)):x.it})).filter(x=>(f!=='sicher'||x.lv==='immer'||x.lv==='info')&&x.it.some(i=>i.k!=='warn'));
  const rows=secs.flatMap(x=>x.it.filter(i=>i.k==='row')).length;
  return `<div class="blatt pin" id="blatt">
    <div class="blhead"><div><h1>Spickzettel-Pinnwand</h1><p class="hint">Aus seinen alten Tests: Rot kam in jedem Test, Orange oft. Antippen dreht den Zettel um.</p></div>
      <div class="blprog"><b>${st.ok}<small>/${st.n}</small></b><span>Zettel kannst du</span><span class="blbar"><i style="width:${pc}%"></i></span></div></div>
    <div class="blact"><button class="btn hl" type="button" data-act="blquiz" data-v="offen">Abfragen${st.n-st.ok?` (${st.n-st.ok} offen)`:''}</button><button class="btn" type="button" data-act="blquiz" data-v="sicher">Nur „Kommt sicher“</button><button class="btn ghost" type="button" data-act="blprint">Drucken</button></div>
    <nav class="chips blnav" aria-label="Filter"><a class="chip${f==='alle'?' on':''}" href="${T}">Alle</a><a class="chip${f==='sicher'?' on':''}" href="${T}/sicher">Kommt sicher</a><a class="chip${f==='offen'?' on':''}" href="${T}/offen">Noch nicht gekonnt</a>
      ${secs.map((x,i)=>`<a class="chip lvc-${x.lv}" href="#bl-${i}" data-act="blgo" data-i="${i}">${blFmt(x.ti)}</a>`).join('')}</nav>
    ${show.length?show.map(x=>{const s2=blStats(t.id,[x]);return `<section class="blsec lv-${x.lv}" id="bl-${x.si}"><header><span class="tape">${BL_LV[x.lv]}</span><h2>${blFmt(x.ti)}</h2><small>${blFmt(x.info)}${s2.n?` · ${s2.ok}/${s2.n} ✓`:''}</small></header>
      <div class="zets">${x.it.map((it,i)=>blNote(t.id,it,i+x.si*3)).join('')}</div></section>`}).join(''):`<p class="empty">Alles gekonnt. Stark! <a href="${T}">Alle Zettel zeigen</a></p>`}
    ${rows?'':''}</div>`}
/* Abfragen: ein großer Zettel nach dem anderen */
function blQuiz(tid,mode){const b=blattOf(tid);if(!b)return;const secs=blattParse(b.text);
  let it=secs.filter(x=>mode!=='sicher'||x.lv==='immer').flatMap(x=>x.it.filter(i=>i.k==='row').map(i=>({...i,lv:x.lv,ti:x.ti})));
  if(mode==='offen'){const o=it.filter(i=>!blDone(tid,i.id));if(o.length)it=o}
  it=shuffle(it).sort((a,b)=>(a.lv==='immer'?0:1)-(b.lv==='immer'?0:1));
  S.blq={tid,q:it,i:0,flip:false,ok:0,n:it.length,wrong:[]};blQPaint()}
function blQPaint(){let o=$('blq');const Q=S.blq;if(!Q){if(o)o.remove();document.body.classList.remove('blq-on');return}
  if(!o){o=document.createElement('div');o.id='blq';o.className='blq';o.setAttribute('role','dialog');o.setAttribute('aria-label','Abfragen');document.body.appendChild(o);document.body.classList.add('blq-on')}
  const it=Q.q[Q.i];
  if(!it){o.innerHTML=`<div class="blqbox"><div class="zet big c-mi" style="--r:-1deg"><div class="zin"><div class="zf"><span class="ztag">Fertig!</span><p><b>${Q.ok} von ${Q.n}</b> beim ersten Mal gewusst.</p>${Q.wrong.length?`<small>Nochmal anschauen: ${Q.wrong.slice(0,6).map(w=>blFmt(w)).join(' · ')}</small>`:'<small>Alles gewusst. Ab zum Test!</small>'}</div></div></div>
    <div class="row blqbtn"><button class="btn hl" type="button" data-act="blqagain">Nochmal</button><button class="btn ghost" type="button" data-act="blqzu">Schließen</button></div></div>`;return}
  const done=Q.i,pc=Math.round(done/Math.max(1,Q.q.length)*100);
  o.innerHTML=`<div class="blqbox"><div class="blqtop"><button class="btn sm ghost" type="button" data-act="blqzu" aria-label="Schließen">✕</button><span class="blbar"><i style="width:${pc}%"></i></span><small>${Q.i+1}/${Q.q.length}</small></div>
    <p class="blqsec"><span class="tape lvt-${it.lv}">${BL_LV[it.lv]}</span> ${blFmt(it.ti)}</p>
    <div class="zet big flip c-${['ge','ro','mi','bl','or','li'][Q.i%6]}${Q.flip?' on':''}" style="--r:${Q.i%2?1.2:-1.2}deg" data-act="blqflip" role="button" tabindex="0"><div class="zin">
      <div class="zf"><span class="ztag">?</span><p>${blFmt(it.a)}</p><small>Tippen zum Umdrehen</small></div><div class="zb"><p>${blFmt(it.b)}</p></div></div></div>
    <div class="row blqbtn">${Q.flip?`<button class="btn" type="button" data-act="blqno">Nochmal</button><button class="btn hl" type="button" data-act="blqyes">Gewusst ✓</button>`:`<button class="btn hl" type="button" data-act="blqflip">Umdrehen</button>`}</div></div>`}
function blAct(a,b,e){const Q=S.blq;
  if(a==='blflip'){if(e.target.closest('.zok'))return;b.classList.toggle('on');return}
  if(a==='blok'){e.stopPropagation();const tid=(location.hash.match(/#\/test\/([^/]+)/)||[])[1];if(!tid)return;const t=decodeURIComponent(tid),now=!blDone(t,b.dataset.id);blSet(t,b.dataset.id,now);
    const z=b.closest('.zet');z.classList.toggle('ok',now);b.textContent=now?'✓ Kann ich':'Kann ich';b.setAttribute('aria-pressed',now);if(now&&P.motion){z.classList.add('stamp');setTimeout(()=>z.classList.remove('stamp'),500)}
    const bl=$('blatt');if(bl){const T=S.tests.find(x=>x.id===t),secs=blattParse(blattOf(t).text),st=blStats(t,secs),pr=bl.querySelector('.blprog');if(pr){pr.querySelector('b').innerHTML=`${st.ok}<small>/${st.n}</small>`;pr.querySelector('.blbar i').style.width=Math.round(st.ok/st.n*100)+'%'}}return}
  if(a==='blquiz'){const tid=decodeURIComponent((location.hash.match(/#\/test\/([^/]+)/)||[])[1]||'');blQuiz(tid,b.dataset.v);return}
  if(a==='blqflip'){if(Q){Q.flip=!Q.flip;blQPaint()}return}
  if(a==='blqyes'||a==='blqno'){if(!Q)return;const it=Q.q[Q.i];
    if(a==='blqyes'){if(!it.again)Q.ok++;blSet(Q.tid,it.id,true)}
    else{if(!it.again){Q.wrong.push(it.a)}blSet(Q.tid,it.id,false);const c={...it,again:1},at=Math.min(Q.q.length,Q.i+4);Q.q.splice(at,0,c)}
    Q.i++;Q.flip=false;blQPaint();return}
  if(a==='blqagain'){if(Q)blQuiz(Q.tid,'offen');return}
  if(a==='blqzu'){S.blq=null;blQPaint();route();return}
}
function viewLStart(t){
  const nx=naechstes(t.id),ths=themenOf(t.id),T='#/test/'+encodeURIComponent(t.id),due=dueOf(t.id).length,fe=wrongOf(t.id).length,fr=fragenOf(t.id).length,ls=myLs(t.id),last=ls.sim[ls.sim.length-1];
  const quick=[due&&[`${due} ${due===1?'Karte':'Karten'} fällig`,T+'/ueben/karten'],fe&&[`${fe} ${fe===1?'Fehler':'Fehler'} ausbessern`,T+'/ueben/quiz/fehler'],fr>=3&&[last?`Letzte Simulation: Note ${last.note}`:'Testsimulation',T+'/sim'],(()=>{const G=spOf(t.id);if(!G.length)return null;const g=G.find(x=>!spRec(t.id,x.id))||G[Math.floor(Date.now()/864e5)%G.length];return ['Spiel: '+(g.titel||SPIELE[D(g).art]),T+'/ueben/spiel/'+encodeURIComponent(g.id)]})()].filter(Boolean).slice(0,4);
  const empty=!ths.length&&!matsOf(t.id).length&&!fr;
  return `<div class="lstart">
    ${nx?`<a class="nextc" href="${esc(nx.h)}"><span class="nxt"><small>Als Nächstes</small><b>${esc(nx.t)}</b></span><span class="btn hl">${esc(nx.b)} →</span></a>`
      :`<div class="nextc"><span class="nxt"><small>Als Nächstes</small><b>${empty?'Noch keine Lerninhalte':'Alles erledigt'}</b></span></div>`}
    ${cookHtml(t.id)}
  </div>
  ${blattCard(t)}
  ${setRow(t)}
  ${quick.length?`<div class="quick">${quick.map(([l,h])=>`<a href="${esc(h)}">${esc(l)}</a>`).join('')}</div>`:''}
  ${ths.length?`<h2 class="lh2">Themen</h2><div class="thgrid">${ths.map(th=>thCard(t,th)).join('')}</div>`:''}
  ${kTeaser(t.id)}
  ${kiBox(t.id)}`;
}
function kiBox(id){
  return `<details class="card kid" id="ki"><summary>KI-Lernhelfer</summary><div class="kibox"><div class="kilog" id="kilog" aria-live="polite">${kiLog(id)}</div>
    <div class="chips" aria-label="Vorschläge">${KI_SUG.map(s=>`<button class="chip" type="button" data-act="kisug" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <form id="fKi" class="kiform" data-test="${esc(id)}" autocomplete="off"><label class="sr" for="kiFrage">Deine Frage an die KI</label><textarea id="kiFrage" rows="2" maxlength="1000" required placeholder="Deine Frage …"></textarea><button class="btn">Fragen</button></form>
    <p class="hint"><a href="#/ki/${encodeURIComponent(id)}">Großer KI-Chat →</a></p></div></details>`;
}
function viewThemen(t){
  const ths=themenOf(t.id),all=matsOf(t.id);
  return `${ths.length?`<div class="thgrid">${ths.map(th=>thCard(t,th)).join('')}</div>`:''}
  ${all.length?`<h2 class="lh2">Material</h2><div class="mats">${all.map(m=>matHtml(m,t.subject)).join('')}</div>`:''}
  ${!ths.length&&!all.length?'<p class="empty">Noch keine Themen.</p>':''}`;
}
function viewThema(t,thid){
  const th=thOf(thid);if(!th||th.test_id!==t.id)return '<p class="empty">Dieses Thema gibt es nicht mehr.</p>';
  const T='#/test/'+encodeURIComponent(t.id),c=thCol(thid),ls=myLs(t.id),L=lessonsOf(t.id,thid),nl=L.find(l=>!ls.lektionen[l.id]),pr=thProg(t.id,thid);
  const K=inhOf(t.id,'karte',thid),due=dueOf(t.id,thid).length,F=fragenOf(t.id,thid),fe=wrongOf(t.id,thid).length;
  return `<div class="thhead" style="--c:${c}"><a class="back" href="${T}/themen">← Themen</a><div class="thh">${ring(pr.pct,c)}<div><h2>${esc(th.titel)}</h2><p class="hint">${pr.pct} % · ${pr.lDone} von ${L.length} Lektionen</p></div></div><a class="btn sm ghost kibtn" href="#/ki/${encodeURIComponent(t.id)}/${encodeURIComponent(thid)}">${KI_ICO}KI zu diesem Thema</a></div>
  ${L.length?`<ol class="path" style="--c:${c}">${L.map((l,i)=>{const d=!!ls.lektionen[l.id],nx=l===nl;return `<li class="${d?'done':nx?'nx':''}"><a href="${T}/lektion/${encodeURIComponent(l.id)}"><span class="pn">${d?'✓':i+1}</span><span class="pt"><b>${esc(l.titel||'Lektion '+(i+1))}</b><small>${d?'erledigt':nx?'als Nächstes':'offen'}</small></span></a></li>`}).join('')}</ol>`:''}
  ${nl?`<div class="row"><a class="btn hl" href="${T}/lektion/${encodeURIComponent(nl.id)}">${L.indexOf(nl)?'Weiter: ':'Starten: '}${esc(nl.titel||'Lektion')} →</a></div>`:''}
  ${K.length||F.length?`<h3 class="lh3">Üben zu ${esc(th.titel)}</h3><div class="tiles">
    ${F.length?`<a class="tile art-t" href="${T}/ueben/quiz/thema:${encodeURIComponent(thid)}">${artSvg('quiz')}<b>Quiz</b><span>${F.length} ${F.length===1?'Frage':'Fragen'}${fe?` · ${fe} falsch`:''}</span></a>`:''}
    ${K.length?`<a class="tile art-t" href="${T}/ueben/karten/${encodeURIComponent(thid)}">${artSvg('karten')}<b>Karteikarten</b><span>${K.length} Karten${due?` · ${due} fällig`:''}</span></a>`:''}</div>`:''}
  ${spOf(t.id,thid).length?`<h3 class="lh3">Spiele zu ${esc(th.titel)}</h3>${spTiles(t,thid)}`:''}`;
}


/* ---------- Spiele ----------
   Inhalte vom Typ "spiel" (Tabelle inhalte), daten.art bestimmt das Spiel:
   paare (Memory), sortieren, gleichung (Reaktionsgleichungen ausgleichen), atom (Atom-Baukasten), blitz (Richtig/Falsch auf Zeit).
   Bestwerte liegen im Lernstand unter spiele[id]. */
/* Titelbilder für Spiele, Quiz und Karteikarten (eigene SVG-Illustrationen, je Art eigene Farben) */
const ART_BG={sortieren:['#7c3aed','#db2777'],paare:['#0ea5e9','#6366f1'],gleichung:['#059669','#0ea5e9'],atom:['#2563eb','#7c3aed'],blitz:['#f59e0b','#ef4444'],tippen:['#14b8a6','#3b82f6'],meteor:['#1e1b4b','#7c2d12'],boss:['#4c1d95','#be123c'],quiz:['#f97316','#db2777'],karten:['#0891b2','#4f46e5']};
const ART={
sortieren:`<g opacity=".25"><circle cx="30" cy="20" r="3" fill="#fff"/><circle cx="170" cy="30" r="2" fill="#fff"/></g>
  <g transform="translate(0 4)"><rect x="34" y="58" width="36" height="30" rx="5" fill="#fde047"/><rect x="82" y="58" width="36" height="30" rx="5" fill="#67e8f9"/><rect x="130" y="58" width="36" height="30" rx="5" fill="#86efac"/>
  <rect x="30" y="54" width="44" height="7" rx="3" fill="#facc15"/><rect x="78" y="54" width="44" height="7" rx="3" fill="#22d3ee"/><rect x="126" y="54" width="44" height="7" rx="3" fill="#4ade80"/></g>
  <g class="af"><rect x="44" y="18" width="18" height="18" rx="4" fill="#fff" transform="rotate(-12 53 27)"/><circle cx="100" cy="30" r="10" fill="#fff"/><path d="M148 16l11 20h-22z" fill="#fff"/></g>
  <path d="M53 40v8M100 43v6M148 40v8" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 3" stroke-linecap="round" opacity=".8"/>`,
paare:`<g transform="rotate(-6 100 50)"><rect x="28" y="18" width="30" height="40" rx="6" fill="#ffffff2e"/><rect x="64" y="14" width="30" height="40" rx="6" fill="#fff"/><text x="79" y="41" font-size="18" text-anchor="middle" font-weight="800" fill="#6366f1" font-family="system-ui">Fe</text>
  <rect x="100" y="20" width="30" height="40" rx="6" fill="#fff"/><text x="115" y="44" font-size="10" text-anchor="middle" font-weight="800" fill="#0ea5e9" font-family="system-ui">Eisen</text>
  <rect x="136" y="16" width="30" height="40" rx="6" fill="#ffffff2e"/><rect x="46" y="62" width="30" height="40" rx="6" fill="#ffffff2e"/><rect x="118" y="64" width="30" height="40" rx="6" fill="#ffffff2e"/></g>
  <path class="af" d="M96 70l5-5 5 5 5-5" stroke="#fde047" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="160" cy="76" r="9" fill="#fde047"/><path d="M155 76l4 4 7-8" stroke="#6366f1" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
gleichung:`<path d="M100 22v58M70 86h60" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path class="aw" d="M40 34h120" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <path d="M40 34l-16 28h32zM160 34l-16 28h32z" fill="#ffffff40" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="34" cy="56" r="6" fill="#fde047"/><circle cx="46" cy="56" r="6" fill="#fde047"/><circle cx="154" cy="56" r="6" fill="#f472b6"/><circle cx="166" cy="56" r="6" fill="#f472b6"/>
  <circle cx="100" cy="22" r="7" fill="#fff"/><text x="100" y="98" font-size="11" text-anchor="middle" font-weight="800" fill="#fff" opacity=".85" font-family="system-ui">2H₂ + O₂ → 2H₂O</text>`,
atom:`<g class="ar" style="transform-origin:100px 50px"><ellipse cx="100" cy="50" rx="62" ry="20" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9"/><ellipse cx="100" cy="50" rx="62" ry="20" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9" transform="rotate(60 100 50)"/><ellipse cx="100" cy="50" rx="62" ry="20" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9" transform="rotate(-60 100 50)"/>
  <circle cx="162" cy="50" r="5" fill="#67e8f9"/><circle cx="69" cy="23" r="5" fill="#67e8f9"/><circle cx="69" cy="77" r="5" fill="#67e8f9"/></g>
  <circle cx="95" cy="47" r="8" fill="#f87171"/><circle cx="105" cy="47" r="8" fill="#e5e7eb"/><circle cx="100" cy="56" r="8" fill="#f87171"/><circle cx="100" cy="42" r="7" fill="#e5e7eb"/>`,
blitz:`<circle cx="100" cy="52" r="34" fill="#ffffff26"/><circle cx="100" cy="52" r="34" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="160 214" stroke-linecap="round" transform="rotate(-90 100 52)"/>
  <path class="af" d="M106 20L82 56h16l-6 28 26-38h-17z" fill="#fde047" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M36 30h18M30 44h22M38 58h14M148 30h18M150 44h22M148 58h14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
tippen:`<rect x="30" y="16" width="140" height="28" rx="8" fill="#fff"/><text x="44" y="36" font-size="15" font-weight="800" fill="#0f766e" font-family="system-ui">H₂O = Wass</text><rect class="ab" x="134" y="22" width="3" height="16" fill="#0f766e"/>
  ${[0,1,2,3,4,5,6].map(i=>`<rect x="${32+i*20}" y="54" width="16" height="14" rx="3" fill="#ffffff${i===3?'':'55'}"/>`).join('')}${[0,1,2,3,4,5].map(i=>`<rect x="${42+i*20}" y="72" width="16" height="14" rx="3" fill="#ffffff55"/>`).join('')}`,
meteor:`<g opacity=".7"><circle cx="20" cy="14" r="1.5" fill="#fff"/><circle cx="60" cy="8" r="1" fill="#fff"/><circle cx="150" cy="12" r="1.5" fill="#fff"/><circle cx="185" cy="30" r="1" fill="#fff"/></g>
  <g class="am"><path d="M64 10L92 40" stroke="#fb923c" stroke-width="7" stroke-linecap="round" opacity=".55"/><circle cx="94" cy="42" r="10" fill="#f97316"/><circle cx="91" cy="39" r="3" fill="#fdba74"/></g>
  <path d="M130 6l18 20" stroke="#fb923c" stroke-width="5" stroke-linecap="round" opacity=".5"/><circle cx="150" cy="28" r="7" fill="#f97316"/>
  <path d="M0 100V78h14V66h12v12h10V58h16v20h10V70h14v30zM96 100V74h12V62h14v14h10V68h16v12h12V60h18v40h22V100z" fill="#0b0d17"/><g fill="#fde047" opacity=".8"><rect x="40" y="64" width="3" height="3"/><rect x="110" y="68" width="3" height="3"/><rect x="170" y="66" width="3" height="3"/><rect x="18" y="82" width="3" height="3"/></g>`,
boss:`<rect x="40" y="10" width="120" height="8" rx="4" fill="#00000055"/><rect x="40" y="10" width="78" height="8" rx="4" fill="#4ade80"/>
  <g class="af"><path d="M62 92c0-34 16-62 38-62s38 28 38 62z" fill="#a3e635"/><circle cx="86" cy="56" r="10" fill="#fff"/><circle cx="114" cy="56" r="10" fill="#fff"/><circle cx="88" cy="58" r="4.5" fill="#111"/><circle cx="112" cy="58" r="4.5" fill="#111"/>
  <path d="M76 44l18 6M124 44l-18 6" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M84 76q16 10 32 0" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M92 78l3 6 3-6M104 78l3 6 3-6" fill="#fff"/></g>
  <path d="M150 40l14-8-4 14 14 2-14 8" fill="#fde047"/>`,
quiz:`<rect x="26" y="16" width="96" height="44" rx="12" fill="#fff"/><path d="M50 60l-4 14 16-14" fill="#fff"/><text x="74" y="48" font-size="30" text-anchor="middle" font-weight="900" fill="#ea580c" font-family="system-ui">?</text>
  <g font-family="system-ui" font-weight="800" font-size="11"><rect x="118" y="38" width="58" height="16" rx="8" fill="#ffffff40"/><text x="128" y="50" fill="#fff">A</text><rect x="118" y="58" width="58" height="16" rx="8" fill="#4ade80"/><text x="128" y="70" fill="#14532d">B ✓</text><rect x="118" y="78" width="58" height="16" rx="8" fill="#ffffff40"/><text x="128" y="90" fill="#fff">C</text></g>`,
karten:`<rect x="58" y="26" width="92" height="58" rx="10" fill="#ffffff40" transform="rotate(8 104 55)"/><rect x="52" y="22" width="92" height="58" rx="10" fill="#ffffff70" transform="rotate(-4 98 51)"/>
  <g class="af"><rect x="54" y="18" width="92" height="58" rx="10" fill="#fff"/><text x="100" y="45" font-size="13" text-anchor="middle" font-weight="800" fill="#4f46e5" font-family="system-ui">Fe</text><path d="M70 56h60" stroke="#c7d2fe" stroke-width="2"/><text x="100" y="69" font-size="10" text-anchor="middle" font-weight="700" fill="#0891b2" font-family="system-ui">= Eisen</text></g>
  <path d="M160 28a14 14 0 1 1-4-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M158 12l-2 7 7 1" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`
};
function artSvg(k){const a=ART[k]?k:'blitz',[c1,c2]=ART_BG[a],id='ag'+a;
  return `<svg class="art" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="200" height="100" fill="url(#${id})"/><circle cx="180" cy="-10" r="50" fill="#ffffff14"/><circle cx="10" cy="110" r="40" fill="#ffffff10"/>${ART[a]}</svg>`}

const SPIELE={paare:'Memory',sortieren:'Sortieren',gleichung:'Ausgleichen',atom:'Atom-Baukasten',blitz:'Blitzrunde',tippen:'Schreiben',meteor:'Arcade',boss:'Arcade'};
const SPIC={
  paare:'<rect x="3" y="4" width="8" height="11" rx="2"/><rect x="13" y="9" width="8" height="11" rx="2"/>',
  sortieren:'<path d="M4 6h7M4 12h7M4 18h7M15 4v16M15 20l-3-3M15 20l3-3"/>',
  gleichung:'<path d="M3 12h4M5 10v4M10 12h5M13 9l3 3-3 3M18 10h3M18 14h3"/>',
  atom:'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  blitz:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',tippen:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  meteor:'<circle cx="15" cy="15" r="5"/><path d="M11 11 3 3M14 9 9 4M9 14 4 9"/>',boss:'<path d="M5 20v-8a7 7 0 0 1 14 0v8l-2.5-2-2.5 2-2-2-2 2-2.5-2z"/><path d="M9 11h.01M15 11h.01"/>'};
const spIcon=a=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SPIC[a]||SPIC.blitz}</svg>`;
const spOf=(tid,th)=>(th?[]:autoSp(tid)).concat(inhOf(tid,'spiel',th).filter(x=>SPIELE[D(x).art]));
// Zahlen in Formeln tief stellen: H2O, C6H12O6, LD50. Text wird vorher escaped.
const fx=s=>chem(esc(s));
function spRec(tid,id){const ls=myLs(tid);return (ls.spiele&&ls.spiele[id])||null}
function spSave(tid,id,score,max){
  const ls=myLs(tid);if(!ls.spiele||typeof ls.spiele!=='object')ls.spiele={};
  const o=ls.spiele[id]||{best:0,n:0},neu=score>(o.best||0);o.n=(o.n||0)+1;o.at=ymd(today());o.max=max;if(neu)o.best=score;ls.spiele[id]=o;saveLs(tid);return neu;
}
let spT=0;function stopSp(){if(spT){clearInterval(spT);clearTimeout(spT);spT=0}if(typeof mtRaf!=='undefined'&&mtRaf){cancelAnimationFrame(mtRaf);mtRaf=0}}
function spTile(t,g){const d=D(g),r=spRec(t.id,g.id);return `<a class="sptile" href="#/test/${encodeURIComponent(t.id)}/ueben/spiel/${encodeURIComponent(g.id)}" style="--c:${thCol(g.thema_id)}">${artSvg(d.art)}<span class="spt"><small>${SPIELE[d.art]}</small><b>${esc(g.titel||SPIELE[d.art])}</b><span>${r?`Bestwert ${r.best}${r.max?' von '+r.max:''}`:'Noch nicht gespielt'}</span></span></a>`}
// Üben-Seite: Spiele ohne Thema zuerst (z. B. Blitzrunde), dann nach Thema gruppiert.
function spGruppen(t){const G=spOf(t.id),frei=G.filter(g=>!g.thema_id);return (frei.length?`<div class="sptiles">${frei.map(g=>spTile(t,g)).join('')}</div>`:'')+themenOf(t.id).filter(th=>G.some(g=>g.thema_id===th.id)).map(th=>`<h3 class="spgh"><i class="dot" style="background:${thCol(th.id)}"></i>${esc(th.titel)}</h3>${spTiles(t,th.id)}`).join('')}
function spTiles(t,th){const G=spOf(t.id,th);return G.length?`<div class="sptiles">${G.map(g=>spTile(t,g)).join('')}</div>`:''}

// Neue Runde vorbereiten
function spNew(g){
  const d=D(g),art=d.art,o={id:g.id,tid:g.test_id,art,i:0,ok:0,fehler:[],done:false,t0:Date.now()};
  if(art==='meteor')mtNew(o,g.test_id);
  if(art==='boss')bsNew(o,g.test_id);
  if(art==='paare'){const P=shuffle((d.paare||[]).filter(p=>Array.isArray(p)&&p.length>1).slice()).slice(0,6);o.cards=shuffle(P.flatMap((p,k)=>[{k,t:String(p[0])},{k,t:String(p[1])}]));o.open=[];o.found=[];o.zuege=0;o.n=P.length}
  if(art==='sortieren')o.q=shuffle((d.items||[]).slice()).slice(0,12);
  if(art==='gleichung'){o.q=shuffle((d.aufgaben||[]).slice()).slice(0,6);o.k=null;o.tipp=0}
  if(art==='atom'){o.q=shuffle((d.aufgaben||[]).slice()).slice(0,8);o.p=0;o.n=0;o.e=0}
  if(art==='blitz'){o.q=shuffle((d.aussagen||[]).slice());o.end=Date.now()+60000;o.last=null}
  if(art==='tippen'){const r=d.richtung||'beide';o.q=shuffle((d.paare||[]).filter(p=>Array.isArray(p)&&p.length>1).slice()).slice(0,+d.runde||10).map(p=>{const de=r==='de-en'||(r==='beide'&&Math.random()<.5);return {f:String(de?p[1]:p[0]),a:String(de?p[0]:p[1]),de}});o.n=o.q.length;o.last=null;o.nach=0}
  S.sp=o;return o;
}
function viewSpiel(t,id){
  const T='#/test/'+encodeURIComponent(t.id),g=spOf(t.id).find(x=>x.id===id)||S.inhalte.find(x=>x.id===id&&x.typ==='spiel'&&x.test_id===t.id);
  if(!g)return `<a class="back" href="${T}/ueben">← Üben</a><p class="empty">Dieses Spiel gibt es nicht mehr.</p>`;
  const d=D(g),o=S.sp&&S.sp.id===id?S.sp:spNew(g),r=spRec(t.id,id);
  const head=`<a class="back" href="${T}/ueben">← Üben</a><div class="sphead" style="--c:${thCol(g.thema_id)}"><span class="spi">${spIcon(o.art)}</span><div><p class="eyebrow">${SPIELE[o.art]}${r?` · Bestwert ${r.best}${r.max?' von '+r.max:''}`:''}</p><h2>${esc(g.titel||SPIELE[o.art])}</h2></div></div>`;
  let body='';
  if(o.done)body=spEnde(t,g,o);
  else if(o.art==='paare')body=spPaare(o);
  else if(o.art==='sortieren')body=spSort(o,d);
  else if(o.art==='gleichung')body=spGl(o);
  else if(o.art==='atom')body=spAtom(o);
  else if(o.art==='blitz')body=spBlitz(o);
  else if(o.art==='tippen')body=spTip(o);
  else if(o.art==='meteor')body=spMeteor(o);
  else if(o.art==='boss')body=spBoss(o);
  return head+`<div class="spbody">${body}</div>${g.auto?'':`<div class="lfoot">${askBtn(g.id)}</div>`}`;
}
function spEnde(t,g,o){
  const T='#/test/'+encodeURIComponent(t.id),max=o.max,r=spRec(t.id,g.id);
  const lob=max&&o.score/max>=.9?'Stark!':max&&o.score/max>=.6?'Gut gemacht!':'Weiter üben, das wird!';
  return `<div class="card spend"><p class="eyebrow">${o.neu?'Neuer Bestwert!':'Fertig'}</p><h2>${esc(o.titel||lob)}</h2><p class="spscore"><b>${o.score}</b>${max?` von ${max}`:''} ${esc(o.einheit||'Punkte')}</p>${r&&!o.neu?`<p class="hint">Dein Bestwert: ${r.best}</p>`:''}
  ${o.fehler.length?`<h3 class="lh3">Das nochmal anschauen</h3><ul class="spfehler">${o.fehler.map(f=>`<li><b>${fx(f.t)}</b><span>${fx(f.x)}</span></li>`).join('')}</ul>`:''}
  <div class="row"><button class="btn hl" type="button" data-act="sp" data-k="neu">Nochmal spielen</button><a class="btn ghost" href="${T}/ueben">Andere Spiele</a></div></div>`;
}
function spFertig(o,score,max,einheit){const tid=o.tid||(S.inhalte.find(x=>x.id===o.id)||{}).test_id;o.done=true;o.score=score;o.max=max;o.einheit=einheit;o.neu=tid?spSave(tid,o.id,score,max):false;stopSp()}

/* Memory */
function spPaare(o){
  return `<div class="spbar"><span>${o.found.length} von ${o.n} Paaren</span><span>${o.zuege} Züge</span></div>
  <div class="memo">${o.cards.map((c,i)=>{const f=o.found.includes(c.k),op=o.open.includes(i);return `<button type="button" class="mc${f?' ok':op?' open':''}${o.miss&&o.miss.includes(i)?' no':''}" data-act="sp" data-k="flip" data-v="${i}"${f?' disabled':''} aria-label="${f||op?esc(c.t):'Karte '+(i+1)}"><span>${f||op?fx(c.t):'?'}</span></button>`}).join('')}</div>`;
}
function spFlip(o,i){
  if(o.miss){o.open=[];o.miss=null}
  const c=o.cards[i];if(!c||o.found.includes(c.k)||o.open.includes(i))return;
  o.open.push(i);
  if(o.open.length===2){o.zuege++;const [a,b]=o.open;if(o.cards[a].k===o.cards[b].k){o.found.push(c.k);o.open=[]}else o.miss=[a,b]}
  if(o.found.length===o.n){const s=Math.max(10,100-Math.max(0,o.zuege-o.n)*4);spFertig(o,s,100,'Punkte ('+o.zuege+' Züge)')}
}

/* Sortieren */
function spSort(o,d){
  const G=Array.isArray(d.gruppen)?d.gruppen:[];
  if(o.last&&!o.last.ok){const it=o.last.it;return `<div class="spbar"><span>${o.i} von ${o.q.length}</span><span>${o.ok} richtig</span></div>
    <div class="spcard no"><p class="spq">${fx(it[0])}</p><p><b>Gehört zu: ${esc(G[it[1]]||'')}</b></p>${it[2]?`<p class="hint">${fx(it[2])}</p>`:''}</div>
    <div class="row"><button class="btn hl" type="button" data-act="sp" data-k="weiter" id="spNext">Weiter</button></div>`}
  const it=o.q[o.i];
  return `<div class="spbar"><span>${o.i+1} von ${o.q.length}</span><span>${o.serie>1?`${FLAME} ${o.serie}er-Serie`:`${o.ok} richtig`}</span></div><div class="track"><i style="width:${Math.round(o.i/o.q.length*100)}%"></i></div>
  <div class="spcard${o.last&&o.last.ok?' yes':''}"><p class="spq">${fx(it[0])}</p></div>
  <div class="spgr g${Math.min(G.length,4)}">${G.map((x,k)=>`<button class="btn" type="button" data-act="sp" data-k="sort" data-v="${k}">${esc(x)}</button>`).join('')}</div>`;
}
function spSortPick(o,k){
  const it=o.q[o.i],ok=+k===it[1];o.last={ok,it};o.i++;
  if(ok){o.ok++;o.serie=(o.serie||0)+1}else{o.serie=0;o.fehler.push({t:it[0],x:'Richtig: '+(D(S.inhalte.find(x=>x.id===o.id)).gruppen||[])[it[1]]+(it[2]?'. '+it[2]:'')})}
  if(ok&&o.i>=o.q.length)spFertig(o,o.ok,o.q.length,'richtig');
}

/* Reaktionsgleichungen ausgleichen */
function atome(f){
  const st=[{}],re=/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g;let m;
  while((m=re.exec(f))){if(m[1]){const x=st[st.length-1];x[m[1]]=(x[m[1]]||0)+(+m[2]||1)}else if(m[3])st.push({});else if(m[4]&&st.length>1){const x=st.pop(),k=+m[5]||1,p=st[st.length-1];for(const e in x)p[e]=(p[e]||0)+x[e]*k}}
  return st[0];
}
function glZaehl(q,k){const L={},R={},n=q.links.length;q.links.concat(q.rechts).forEach((f,i)=>{const a=atome(f),Z=i<n?L:R;for(const e in a)Z[e]=(Z[e]||0)+a[e]*k[i]});return {L,R}}
const ggT=(a,b)=>b?ggT(b,a%b):a;
function spGl(o){
  const q=o.q[o.i];if(!q)return '';const all=q.links.concat(q.rechts);if(!o.k)o.k=all.map(()=>1);
  const {L,R}=glZaehl(q,o.k),els=[...new Set(Object.keys(L).concat(Object.keys(R)))],bal=els.every(e=>L[e]===R[e]);
  const sp=(f,i)=>`<div class="glsp"><div class="step"><button type="button" data-act="sp" data-k="kminus" data-v="${i}" aria-label="weniger"${o.k[i]<=1||o.geloest?' disabled':''}>−</button><b>${o.k[i]}</b><button type="button" data-act="sp" data-k="kplus" data-v="${i}" aria-label="mehr"${o.k[i]>=12||o.geloest?' disabled':''}>+</button></div><span class="glf">${fx(f)}</span></div>`;
  const side=(arr,off)=>arr.map((f,i)=>sp(f,i+off)).join('<span class="glop">+</span>');
  const tipp=o.tipp?`<p class="hint sptipp">${esc(q.tipp||'Zähl jedes Element links und rechts. Fang mit dem Element an, das nur in wenigen Formeln vorkommt. Sauerstoff zuletzt.')}</p>`:'';
  return `<div class="spbar"><span>Gleichung ${o.i+1} von ${o.q.length}</span><span>${o.ok} gelöst</span></div>
  ${q.name?`<p class="spname">${esc(q.name)}</p>`:''}
  <div class="gl${o.geloest?' ok':''}">${side(q.links,0)}<span class="glop arr">→</span>${side(q.rechts,q.links.length)}</div>
  <table class="glt"><thead><tr><th>Atom</th><th>links</th><th>rechts</th></tr></thead><tbody>${els.map(e=>`<tr class="${L[e]===R[e]?'eq':'ne'}"><td>${esc(e)}</td><td>${L[e]||0}</td><td>${R[e]||0}</td></tr>`).join('')}</tbody></table>
  ${o.geloest?`<div class="spcard yes"><p><b>${o.geloest==='ok'?'Ausgeglichen!':'So geht sie:'}</b> ${q.links.map((f,i)=>(o.k[i]>1?o.k[i]+' ':'')+fx(f)).join(' + ')} → ${q.rechts.map((f,i)=>(o.k[i+q.links.length]>1?o.k[i+q.links.length]+' ':'')+fx(f)).join(' + ')}</p>${q.info?`<p class="hint">${esc(q.info)}</p>`:''}</div><div class="row"><button class="btn hl" type="button" data-act="sp" data-k="glweiter" id="spNext">${o.i+1<o.q.length?'Nächste Gleichung':'Fertig'}</button></div>`
   :`${tipp}${o.msg?`<p class="spmsg">${esc(o.msg)}</p>`:''}<div class="row"><button class="btn hl" type="button" data-act="sp" data-k="glcheck"${bal?'':''}>Prüfen</button>${o.tipp?'':'<button class="btn ghost" type="button" data-act="sp" data-k="tipp">Tipp</button>'}<button class="lnk" type="button" data-act="sp" data-k="glzeig">Lösung zeigen</button></div>`}`;
}
function spGlAct(o,k,v){
  const q=o.q[o.i];o.msg='';
  if(k==='kplus'&&o.k[v]<12)o.k[v]++;
  if(k==='kminus'&&o.k[v]>1)o.k[v]--;
  if(k==='tipp')o.tipp=1;
  if(k==='glcheck'){const {L,R}=glZaehl(q,o.k),els=[...new Set(Object.keys(L).concat(Object.keys(R)))],bal=els.every(e=>L[e]===R[e]);
    if(!bal){const e=els.find(e=>L[e]!==R[e]);o.msg=`Noch nicht: ${e} links ${L[e]||0}, rechts ${R[e]||0}.`;o.miss=(o.miss||0)+1}
    else if(o.k.reduce(ggT)>1)o.msg='Stimmt, aber es geht mit kleineren Zahlen. Teile alle durch '+o.k.reduce(ggT)+'.';
    else{o.geloest='ok';if(!o.tipp&&!o.miss)o.ok++;else o.ok+=0.5}}
  if(k==='glzeig'){o.k=q.loesung.slice();o.geloest='zeig';o.fehler.push({t:q.links.join(' + ')+' → '+q.rechts.join(' + '),x:'Lösung: '+q.loesung.join(', ')})}
  if(k==='glweiter'){o.i++;o.k=null;o.tipp=0;o.miss=0;o.geloest=null;if(o.i>=o.q.length)spFertig(o,Math.round(o.ok*10)/10,o.q.length,'Gleichungen')}
}

/* Atom-Baukasten */
const ELEM=['','H Wasserstoff','He Helium','Li Lithium','Be Beryllium','B Bor','C Kohlenstoff','N Stickstoff','O Sauerstoff','F Fluor','Ne Neon','Na Natrium','Mg Magnesium','Al Aluminium','Si Silicium','P Phosphor','S Schwefel','Cl Chlor','Ar Argon','K Kalium','Ca Calcium','Sc Scandium','Ti Titan','V Vanadium','Cr Chrom','Mn Mangan','Fe Eisen','Co Cobalt','Ni Nickel','Cu Kupfer','Zn Zink'];
ELEM[47]='Ag Silber';ELEM[78]='Pt Platin';ELEM[79]='Au Gold';ELEM[82]='Pb Blei';
const elOf=z=>{const s=ELEM[z]||'';const i=s.indexOf(' ');return i>0?{s:s.slice(0,i),n:s.slice(i+1)}:{s:'?',n:'Element '+z}};
const ldg=l=>l?(Math.abs(l)>1?Math.abs(l):'')+(l>0?'+':'−'):'';
function nuk(z,a,l){const e=elOf(z);return `<span class="nuk"><span class="nz"><sup>${a}</sup><sub>${z}</sub></span><b>${e.s}</b>${l?`<sup class="nld">${ldg(l)}</sup>`:''}</span>`}
// Bohr-Bild: Elektronen auf Schalen (vereinfacht 2, 8, 8, 2 bis 20 Elektronen)
function bohr(p,n,e){
  const cap=[2,8,8,2],sh=[];let r=e;for(const c of cap){if(r<=0)break;sh.push(Math.min(c,r));r-=c}
  const R=[30,48,66,84];
  return `<svg class="bohr" viewBox="0 0 200 200" aria-hidden="true">${R.slice(0,Math.max(sh.length,1)).map(x=>`<circle cx="100" cy="100" r="${x}" class="bs"/>`).join('')}
  <circle cx="100" cy="100" r="18" class="bk"/><text x="100" y="97" class="bt">${p}p</text><text x="100" y="111" class="bt">${n}n</text>
  ${e>20?`<text x="100" y="196" class="bt">${e} e⁻ (zu viele zum Zeichnen)</text>`:sh.map((cnt,s)=>Array.from({length:cnt},(_,j)=>{const a=j/cnt*2*Math.PI-Math.PI/2;return `<circle cx="${(100+R[s]*Math.cos(a)).toFixed(1)}" cy="${(100+R[s]*Math.sin(a)).toFixed(1)}" r="5" class="be"/>`}).join('')).join('')}</svg>`;
}
function spAtom(o){
  const q=o.q[o.i];if(!q)return '';const l=q.l||0,el=elOf(q.z);
  const st=(k,lab)=>`<div class="abox"><span>${lab}</span><div class="step"><button type="button" data-act="sp" data-k="${k}-" aria-label="${lab} weniger"${o[k]<=0||o.ok_?' disabled':''}>−</button><b>${o[k]}</b><button type="button" data-act="sp" data-k="${k}+" aria-label="${lab} mehr"${o.ok_?' disabled':''}>+</button></div><div class="qstep">${[10,-10].map(d=>`<button type="button" class="lnk" data-act="sp" data-k="${k}${d>0?'+':'-'}" data-v="10"${o.ok_?' disabled':''}>${d>0?'+10':'−10'}</button>`).join('')}</div></div>`;
  const lad=o.p-o.e;
  return `<div class="spbar"><span>Teilchen ${o.i+1} von ${o.q.length}</span><span>${o.ok} richtig</span></div>
  <div class="atomz"><div class="ziel"><p class="hint">Bau dieses Teilchen:</p>${nuk(q.z,q.a,l)}<p class="hint">${esc(el.n)}${l?(l>0?' · Kation':' · Anion'):''}</p></div>${bohr(o.p,o.n,o.e)}</div>
  <div class="aboxes">${st('p','Protonen')}${st('n','Neutronen')}${st('e','Elektronen')}</div>
  <p class="hint acur">Dein Teilchen: ${o.p?`${esc(elOf(o.p).n)}, Massenzahl ${o.p+o.n}, Ladung ${lad?ldg(lad):'0'}`:'noch leer'}</p>
  ${o.ok_?`<div class="spcard ${o.ok_==='ok'?'yes':'no'}"><p><b>${o.ok_==='ok'?'Richtig!':'So wäre es richtig:'}</b> ${q.z} Protonen (OZ), ${q.a-q.z} Neutronen (${q.a} − ${q.z}), ${q.z-l} Elektronen${l?` (${q.z} ${l>0?'−':'+'} ${Math.abs(l)})`:''}.</p></div><div class="row"><button class="btn hl" type="button" data-act="sp" data-k="aweiter" id="spNext">${o.i+1<o.q.length?'Nächstes Teilchen':'Fertig'}</button></div>`
  :`${o.msg?`<p class="spmsg">${esc(o.msg)}</p>`:''}<div class="row"><button class="btn hl" type="button" data-act="sp" data-k="acheck">Prüfen</button><button class="lnk" type="button" data-act="sp" data-k="azeig">Auflösen</button></div>`}`;
}
function spAtomAct(o,k,v){
  const q=o.q[o.i];o.msg='';const m=/^([pne])([+-])$/.exec(k);
  if(m){const d=(+v||1)*(m[2]==='+'?1:-1);o[m[1]]=Math.max(0,Math.min(200,o[m[1]]+d));return}
  if(k==='acheck'){const l=q.l||0,okp=o.p===q.z,okn=o.n===q.a-q.z,oke=o.e===q.z-l;
    if(okp&&okn&&oke){o.ok_='ok';if(!o.miss)o.ok++}else{o.miss=(o.miss||0)+1;o.msg=!okp?'Protonen stimmen nicht. Tipp: Protonen = Ordnungszahl (unten).':!okn?'Neutronen stimmen nicht. Tipp: Neutronen = Massenzahl − Ordnungszahl.':'Elektronen stimmen nicht. Tipp: + heißt Elektronen abgegeben, − heißt aufgenommen.'}}
  if(k==='azeig'){o.ok_='zeig';o.fehler.push({t:elOf(q.z).s+' (MZ '+q.a+', OZ '+q.z+(q.l?', Ladung '+ldg(q.l):'')+')',x:`${q.z} p, ${q.a-q.z} n, ${q.z-(q.l||0)} e`})}
  if(k==='aweiter'){o.i++;o.p=0;o.n=0;o.e=0;o.ok_=null;o.miss=0;if(o.i>=o.q.length)spFertig(o,o.ok,o.q.length,'richtig')}
}

/* Blitzrunde: 60 Sekunden, Richtig oder Falsch */
function spBlitz(o){
  const it=o.q[o.i%o.q.length],left=Math.max(0,Math.ceil((o.end-Date.now())/1000));
  return `<div class="spbar"><span class="bltime" id="blTime">${left} s</span><span>${o.ok} richtig · ${o.fehler.length} falsch</span></div><div class="track"><i id="blBar" style="width:${left/60*100}%"></i></div>
  <div class="spcard big${o.last?' '+o.last:''}"><p class="spq">${fx(it[0])}</p></div>
  <div class="spgr g2"><button class="btn yesb" type="button" data-act="sp" data-k="bl" data-v="1">Stimmt</button><button class="btn nob" type="button" data-act="sp" data-k="bl" data-v="0">Stimmt nicht</button></div>`;
}
function spBlitzPick(o,v){
  const it=o.q[o.i%o.q.length],ok=(v==='1')===!!it[1];
  if(ok){o.ok++;o.last='yes'}else{o.last='no';o.fehler.push({t:it[0],x:(it[1]?'Stimmt. ':'Stimmt nicht. ')+(it[2]||'')})}
  o.i++;if(o.i%o.q.length===0)o.q=shuffle(o.q.slice());
}
function tickSp(){
  stopSp();const o=S.sp;if(!o||o.done)return;
  if(o.art==='meteor'){if(o.run&&$('mtSky'))mtMount(o);return}
  if(o.art==='boss'){bsTick(o);return}
  if(o.art!=='blitz')return;
  spT=setInterval(()=>{const left=Math.max(0,Math.ceil((o.end-Date.now())/1000)),el=$('blTime'),bar=$('blBar');
    if(el)el.textContent=left+' s';if(bar)bar.style.width=(left/60*100)+'%';
    if(!el||!document.contains(el)){stopSp();return}
    if(left<=0){spFertig(o,o.ok,0,'richtig in 60 Sekunden');route()}},250);
}
/* ---------- Automatische Spiele aus Karten und Fragen: Meteoritenhagel und Bosskampf ---------- */
const spPoolC={};
function spPool(tid){
  const key=tid+':'+S.inhalte.length;if(spPoolC[tid]&&spPoolC[tid].key===key)return spPoolC[tid].p;
  const out=[];
  fragenOf(tid).forEach(q=>{const a=q.a[q.c];if(a)out.push({f:String(q.text),a:String(a),opts:q.a.filter((_,i)=>i!==q.c).map(String),x:q.x||''})});
  const ks=inhOf(tid,'karte').map(k=>{const m=/\.k\d+([a-z])$/.exec(k.id);return {f:String(k.text||'').trim(),a:String(D(k).rueckseite||'').trim(),g:m?m[1]:''}}).filter(k=>k.f&&k.a);
  ks.forEach(k=>out.push({f:k.f,a:k.a,pool:ks.filter(x=>x.g===k.g&&x.a!==k.a)}));
  spPoolC[tid]={key,p:out};return out;
}
// Falsche Antworten: bei Fragen die echten, bei Karten ähnlich lange Rückseiten anderer Karten.
function spOpts(it,n,max){
  let o=it.opts?shuffle(it.opts.slice()):shuffle((it.pool||[]).map(x=>x.a).sort((a,b)=>Math.abs(a.length-it.a.length)-Math.abs(b.length-it.a.length)).slice(0,10));
  o=o.filter((x,i,A)=>x!==it.a&&A.indexOf(x)===i&&(!max||x.length<=max));return o.slice(0,n);
}
const mtOk=it=>it.a.length<=40&&it.f.length<=110&&spOpts(it,2,40).length>=2;
const bsOk=it=>it.a.length<=90&&it.f.length<=220&&spOpts(it,3,90).length>=2;
function autoSp(tid){
  const P=spPool(tid),G=[];
  if(P.filter(mtOk).length>=8)G.push({id:tid+'.auto.meteor',test_id:tid,typ:'spiel',auto:1,titel:'Meteoritenhagel',text:'Schieß die richtige Antwort ab, bevor sie einschlägt.',daten:{art:'meteor'}});
  if(P.filter(bsOk).length>=8)G.push({id:tid+'.auto.boss',test_id:tid,typ:'spiel',auto:1,titel:'Bosskampf',text:'Besiege drei Bosse mit richtigen Antworten.',daten:{art:'boss'}});
  return G;
}

/* Meteoritenhagel */
const MT_AUA=['Autsch! Das war das Rathaus.','Tschüss, Schulbuffet.','Der Turnsaal ist weg. Manche freuen sich.','Knapp daneben ist auch vorbei.','Die Bibliothek brennt. Niemand merkt es.','Das Lehrerzimmer hat jetzt ein Dachfenster.'];
const MT_COMBO={3:'Combo x3!',5:'Heiß gelaufen!',8:'Meteoritenflüsterer!',12:'Die Stadt baut dir ein Denkmal!',18:'Bist du eigentlich ein Satellit?'};
let mtRaf=0;
function mtNew(o,tid){o.items=shuffle(spPool(tid).filter(mtOk).slice());o.lives=3;o.score=0;o.combo=0;o.best=0;o.round=0;o.mets=[];o.run=false;o.n=0}
function spMeteor(o){
  const st=Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*53)%78+6}%"></i>`).join('');
  return `<div class="spbar mtbar"><span id="mtScore">${o.score} Punkte</span><span id="mtCombo" class="mtcombo">${o.combo>1?'x'+Math.min(o.combo,5):''}</span><span id="mtLives" class="mtlives">${mtHearts(o.lives)}</span></div>
  <div class="mt" id="mt"><div class="mtstars">${st}</div><div class="mtq" id="mtQ">${o.cur?fx(o.cur.f):''}</div><div class="mtsky" id="mtSky"></div>
  <svg class="mtcity" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V38h22V22h18v16h14V30h26v30zM80 60V14h30v46zM110 60V34h20V26h22v34zM152 60V40h16V18h28v42zM196 60V28h34v32zM230 60V36h18V10h24v50zM272 60V32h30v28zM302 60V20h26v40zM328 60V38h22V26h24v34zM374 60V30h26v30z"/><g class="win"><rect x="86" y="20" width="4" height="5"/><rect x="98" y="30" width="4" height="5"/><rect x="176" y="26" width="4" height="5"/><rect x="206" y="36" width="4" height="5"/><rect x="250" y="18" width="4" height="5"/><rect x="258" y="34" width="4" height="5"/><rect x="310" y="28" width="4" height="5"/><rect x="318" y="44" width="4" height="5"/><rect x="384" y="40" width="4" height="5"/></g></svg>
  <div class="mtfl" id="mtFl"></div>
  ${o.run?'':`<div class="mtstart"><h3>Meteoritenhagel</h3><p>Oben steht eine Frage. Tippe den Meteor mit der richtigen Antwort, bevor er die Stadt trifft. Falsch tippen kostet ein Leben.</p><button class="btn hl" type="button" data-act="sp" data-k="start">Los!</button></div>`}</div>`;
}
const mtHearts=n=>[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<n?'':'off'}" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9.1C1 8.4 3.3 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.7 0 6 3.9 4.3 7.4C19 16.4 12 21 12 21z"/></svg>`).join('')+`<span class="sr">${n} Leben</span>`;
function mtRound(o){
  const sky=$('mtSky');if(!sky)return;
  const it=o.items[o.round%o.items.length];o.round++;o.cur=it;o.lock=false;
  const wide=sky.clientWidth>620,n=wide?4:3,opts=shuffle([it.a].concat(spOpts(it,n-1,40)));
  const lanes=shuffle([...Array(opts.length).keys()]);o.nl=opts.length;o.wide=wide;
  // Schmal: breite Meteore, schräg versetzt und nacheinander, damit nichts überlappt.
  o.mets=opts.map((t,i)=>({t,ok:t===it.a,lane:lanes[i],y:wide?-70-Math.random()*90:-80-i*105,dead:false}));
  o.dur=Math.max(3.4,(wide?8:9.5)-o.round*.22);
  $('mtQ').innerHTML=fx(it.f);mtMount(o);
}
function mtMount(o){
  const sky=$('mtSky');if(!sky)return;sky.innerHTML='';
  o.mets.forEach((m,i)=>{if(m.dead)return;const b=document.createElement('button');b.type='button';b.className='met';b.dataset.act='sp';b.dataset.k='met';b.dataset.v=i;
    if(o.wide){b.style.width=`min(calc(${100/o.nl}% - 16px),230px)`;b.style.left=`calc(${(m.lane+.5)*100/o.nl}% - min(calc(${50/o.nl}% - 8px),115px))`}else{b.style.left=`calc(${m.lane*19}% + 8px)`;b.style.width='calc(62% - 16px)'}b.innerHTML=`<span>${fx(m.t)}</span>`;b.style.transform=`translateY(${m.y}px)`;sky.appendChild(b);m.el=b});
  if($('mtQ'))$('mtQ').innerHTML=o.cur?fx(o.cur.f):'';
  mtLoop(o);
}
function mtLoop(o){
  cancelAnimationFrame(mtRaf);let last=performance.now();
  const step=now=>{
    const sky=$('mtSky');if(!sky||S.sp!==o||o.done||!o.run){mtRaf=0;return}
    const dt=Math.min(.05,(now-last)/1000);last=now;
    const H=sky.clientHeight,ground=H-64,v=(ground+120)/o.dur;
    for(const m of o.mets){if(m.dead||!m.el)continue;m.y+=v*dt;m.el.style.transform=`translateY(${m.y}px)`;
      if(m.y+m.el.offsetHeight>=ground){m.dead=true;
        if(m.ok&&!o.lock){m.el.classList.add('crash');mtLose(o,m,true)}else m.el.classList.add('gone');}}
    mtRaf=requestAnimationFrame(step)};
  mtRaf=requestAnimationFrame(step);
}
function mtFloat(o,m,txt,cls){const fl=$('mtFl'),sky=$('mtSky');if(!fl||!m.el)return;const r=m.el.getBoundingClientRect(),R=sky.getBoundingClientRect();const s=document.createElement('span');s.className='mtf '+(cls||'');s.textContent=txt;s.style.left=(r.left-R.left+r.width/2)+'px';s.style.top=(r.top-R.top)+'px';fl.appendChild(s);setTimeout(()=>s.remove(),1300)}
function mtPaint(o){const a=$('mtScore'),c=$('mtCombo'),l=$('mtLives');if(a)a.textContent=o.score+' Punkte';if(c){c.textContent=o.combo>1?'x'+Math.min(o.combo,5):'';c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}if(l)l.innerHTML=mtHearts(o.lives)}
function mtLose(o,m,crash){
  o.lives--;o.combo=0;const mt=$('mt');if(mt){mt.classList.remove('shake');void mt.offsetWidth;mt.classList.add('shake')}
  if(crash){o.lock=true;o.fehler.push({t:o.cur.f,x:o.cur.a});mtFloat(o,m,MT_AUA[Math.floor(Math.random()*MT_AUA.length)],'bad');o.mets.forEach(x=>{if(!x.dead&&x.el){x.dead=true;x.el.classList.add('gone')}})}
  else mtFloat(o,m,'Daneben!','bad');
  mtPaint(o);
  if(o.lives<=0){o.lock=true;setTimeout(()=>{if(S.sp!==o)return;o.run=false;o.titel=o.score>=400?'Die Stadt ist gerettet. Fast.':o.score>=150?'Nicht schlecht, Weltraumheld!':'Die Stadt ist platt. Nochmal?';spFertig(o,o.score,0,'Punkte');route()},1100);return}
  if(crash)setTimeout(()=>{if(S.sp===o&&o.run)mtRound(o)},1300);
}
function mtAct(o,k,v){
  if(k==='start'){o.run=true;const s=document.querySelector('.mtstart');if(s)s.remove();mtRound(o);return}
  if(k!=='met'||o.lock)return;const m=o.mets[+v];if(!m||m.dead)return;
  if(!m.ok){m.dead=true;m.el.classList.add('no');if(!o.fehler.some(f=>f.t===o.cur.f))o.fehler.push({t:o.cur.f,x:o.cur.a});mtLose(o,m,false);return}
  o.lock=true;m.dead=true;o.combo++;o.n++;o.best=Math.max(o.best,o.combo);
  const sky=$('mtSky'),hoch=sky?Math.max(0,Math.round((1-m.y/sky.clientHeight)*10)):0,pts=10*Math.min(o.combo,5)+hoch;o.score+=pts;
  m.el.classList.add('boom');mtFloat(o,m,'+'+pts,'good');if(MT_COMBO[o.combo])setTimeout(()=>mtFloat(o,m,MT_COMBO[o.combo],'combo'),150);
  o.mets.forEach(x=>{if(!x.dead&&x.el){x.dead=true;x.el.classList.add('gone')}});
  mtPaint(o);setTimeout(()=>{if(S.sp===o&&o.run)mtRound(o)},550);
}

/* Bosskampf */
const BOSSE=[
  {n:'Schleimi, der Schludrige',hp:60,c:'#7fb069',sp:['Blubb! Das war wohl nix.','Ich bin glitschig, aber deine Antwort ist glitschiger.','Schleim schlägt Wissen!'],au:['Igitt, das hat gesessen!','Blubb… aua.','Mein schöner Schleim!']},
  {n:'Professor Pudding',hp:90,c:'#c99bd6',sp:['Wackel, wackel: falsch!','Hast du in der Stunde gepennt?','Ich bin weich, deine Antwort auch.'],au:['Hey, ich bin ein Dessert!','Nicht auf die Sahne!','Das gibt einen Fünfer… für mich.']},
  {n:'Kaiser Karteikarte',hp:130,c:'#e07a5f',sp:['Ab in Fach 1 mit dir!','Ich habe 400 Karten, du hast keine Ahnung.','Knie nieder vor dem Stapel!'],au:['Meine Krone!','Unmöglich! Wer hat dir das beigebracht?','Na warte, ich mische mich neu!']}];
const BS_T=12000;
function bsNew(o,tid){o.items=shuffle(spPool(tid).filter(bsOk).slice());o.b=0;o.bhp=BOSSE[0].hp;o.php=100;o.combo=0;o.score=0;o.idx=0;o.phase='start';o.fb=null}
function bsNext(o){const it=o.items[o.idx%o.items.length];o.idx++;o.q={f:it.f,a:it.a,x:it.x||'',opts:shuffle([it.a].concat(spOpts(it,3,90)))};o.phase='frage';o.qt=Date.now();o.fb=null;o.anim=''}
function bsSvg(i){
  const eyes=(y,d)=>`<g class="eyes"><circle cx="${60-d}" cy="${y}" r="9" fill="#fff"/><circle cx="${60+d}" cy="${y}" r="9" fill="#fff"/><circle cx="${62-d}" cy="${y+1}" r="4" fill="#111"/><circle cx="${62+d}" cy="${y+1}" r="4" fill="#111"/></g>`;
  if(i===0)return `<svg viewBox="0 0 120 110"><path d="M14 96Q12 36 60 28q48 8 46 68-8 8-16 0-8 9-16 0-7 9-15 0-7 9-15 0-8 8-16 0z" fill="var(--bc)"/><path d="M36 40q8-10 18-8" stroke="#ffffff55" stroke-width="5" fill="none" stroke-linecap="round"/>${eyes(58,16)}<path d="M46 78q14 10 28 0" stroke="#1b1b1b" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  if(i===1)return `<svg viewBox="0 0 120 110"><path d="M22 100 32 44h56l10 56z" fill="var(--bc)"/><path d="M28 50q4-20 32-20t32 20q-4 8-8 2-5 10-10 1-5 10-10 1-5 10-10 0-5 9-10 0-5 6-8-4z" fill="#f4efe6"/><circle cx="60" cy="24" r="7" fill="#d9473f"/><path d="M60 18q4-8 10-8" stroke="#3d6b35" stroke-width="3" fill="none"/>${eyes(68,15)}<path d="M50 88h20" stroke="#1b1b1b" stroke-width="4" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 120 110"><rect x="24" y="34" width="72" height="70" rx="8" fill="#f4efe6"/><path d="M24 48h72" stroke="var(--bc)" stroke-width="4"/><path d="M30 34 34 12l14 12 12-16 12 16 14-12 4 22z" fill="#f2c94c"/><circle cx="60" cy="16" r="3" fill="#d9473f"/>${eyes(66,15)}<path d="M40 86q10-8 20 0 10-8 20 0" stroke="#3a2c24" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
}
function spBoss(o){
  const B=BOSSE[o.b],bp=Math.max(0,o.bhp)/B.hp*100,f=o.fb;
  const arena=`<div class="barena${f&&!f.ok?' ouch':''}" style="--bc:${B.c}">
    <div class="bhp"><span>${esc(B.n)}</span><div class="hpbar"><i style="width:${bp}%"></i></div></div>
    ${f?`<p class="bsay">${esc(f.say)}</p>`:''}
    <div class="boss${o.anim?' '+o.anim:''}${o.phase==='sieg'||o.phase==='ende'&&o.bhp<=0?' down':''}">${bsSvg(o.b)}${f&&f.ok?`<b class="dmg${f.krit?' krit':''}">-${f.d}${f.krit?' KRITISCH!':''}</b>`:''}</div>
    <div class="bme"><span>Du</span><div class="hpbar me"><i style="width:${Math.max(0,o.php)}%"></i></div><b>${Math.max(0,o.php)}</b></div></div>`;
  if(o.phase==='start')return arena+`<div class="card bq"><h3>Bosskampf</h3><p>Drei Bosse, eine Frage nach der anderen. Richtig und schnell trifft hart, mehrere richtige hintereinander treffen noch härter. Falsch oder zu langsam: Der Boss schlägt zurück.</p><button class="btn hl" type="button" data-act="sp" data-k="los">Kampf starten</button></div>`;
  if(o.phase==='sieg')return arena+`<div class="card bq"><h3>${esc(B.n)} ist besiegt!</h3><p>Nächster Gegner: <b>${esc(BOSSE[o.b+1].n)}</b>. Du bekommst 25 Leben zurück.</p><button class="btn hl" type="button" data-act="sp" data-k="naechster">Weiter kämpfen</button></div>`;
  const q=o.q;
  return arena+`<div class="card bq"><div class="btime">${o.phase==='frage'?`<i style="animation-duration:${BS_T}ms"></i>`:''}</div><p class="bqf">${fx(q.f)}</p>
  <div class="bans">${q.opts.map((t,i)=>{const cls=o.phase==='fb'?(t===q.a?' ok':f&&f.pick===i?' no':' dim'):'';return `<button type="button" class="btn ghost${cls}" data-act="sp" data-k="ans" data-v="${i}"${o.phase!=='frage'?' disabled':''}>${fx(t)}</button>`}).join('')}</div>
  ${o.phase==='fb'&&!f.ok?`<p class="hint">${f.zeit?'Zu langsam! ':''}Richtig ist: <b>${fx(q.a)}</b>${q.x?' · '+fx(q.x):''}</p><button class="btn hl" type="button" id="spNext" data-act="sp" data-k="weiter">Weiter</button>`:''}</div>`;
}
function bsAns(o,i){
  if(o.phase!=='frage')return;stopSp();
  const B=BOSSE[o.b],q=o.q,ok=i>=0&&q.opts[i]===q.a,zeit=Date.now()-o.qt;
  if(ok){o.combo++;let d=10+5*Math.min(o.combo-1,4);if(zeit<4000)d+=5;const krit=Math.random()<.15;if(krit)d*=2;o.bhp-=d;o.score+=d;
    o.fb={ok:true,d,krit,pick:i,say:o.bhp<=0?'Neiiin! Ich komme wieder… vielleicht.':B.au[Math.floor(Math.random()*B.au.length)]};o.anim='hit';o.phase='fb';
    setTimeout(()=>{if(S.sp!==o||o.phase!=='fb')return;bsWeiter(o);route();tickSp()},1300)}
  else{o.combo=0;const d=15+Math.floor(Math.random()*11);o.php-=d;o.fehler.push({t:q.f,x:q.a});
    o.fb={ok:false,d,pick:i,zeit:i<0,say:B.sp[Math.floor(Math.random()*B.sp.length)]+` (-${d})`};o.anim='atk';o.phase='fb'}
}
function bsWeiter(o){
  if(o.php<=0){o.titel=BOSSE[o.b].n+' hat gewonnen. Revanche?';spFertig(o,o.score,0,'Schaden ausgeteilt');return}
  if(o.bhp<=0){o.score+=50;if(o.b>=BOSSE.length-1){o.score+=Math.max(0,o.php);o.titel='Alle drei Bosse besiegt. Legende!';spFertig(o,o.score,0,'Punkte');return}o.phase='sieg';o.anim='';o.fb=null;return}
  bsNext(o);
}
function bsAct(o,k,v){
  if(k==='los')bsNext(o);
  else if(k==='naechster'){o.b++;o.bhp=BOSSE[o.b].hp;o.php=Math.min(100,o.php+25);bsNext(o)}
  else if(k==='ans')bsAns(o,+v);
  else if(k==='weiter'&&o.phase==='fb')bsWeiter(o);
  route();tickSp();
}
function bsTick(o){
  if(o.phase!=='frage')return;const left=BS_T-(Date.now()-o.qt);
  spT=setTimeout(()=>{spT=0;if(S.sp===o&&o.phase==='frage'){bsAns(o,-1);route()}},Math.max(0,left));
}
/* Schreiben: Vokabel sehen, Übersetzung tippen (aktives Erinnern). Falsche kommen am Ende nochmal. */
const vN=s=>String(s).toLowerCase().normalize('NFC').replace(/[’‘`´']/g,'').replace(/\b(sb|so)\b/g,'someone').replace(/\bsth\b/g,'something').replace(/[()]/g,'').replace(/[-–]/g,' ').replace(/[.,!?;:"]/g,' ').replace(/\s+/g,' ').trim().replace(/^to /,'');
function vVar(a){
  // "a / b" heißt: das Wort davor oder danach. Kommas trennen ganze Alternativen (nicht vor dass, ob, um …).
  const out=new Set(),teile=[a];String(a).split(/,\s*/).forEach((x,i,arr)=>{if(arr.length>1&&!/^(dass|ob|um|wie|der|die|das|mit|auf|für|wenn|weil)\b/i.test(arr[i+1]||'x')&&!/^(dass|ob|um|wie|der|die|das|mit|auf|für|wenn|weil)\b/i.test(x))teile.push(x)});
  for(const t of teile){let v=[''];const w=String(t).split(/\s+/);for(let i=0;i<w.length;i++){if(w[i]==='/'||!w[i])continue;const alt=[w[i]];while(w[i+1]==='/'&&w[i+2]){alt.push(w[i+2]);i+=2}const ws=alt.flatMap(x=>x.split('/'));v=v.flatMap(p=>ws.map(x=>p+' '+x)).slice(0,64)}v.forEach(x=>out.add(vN(x)))}
  out.add(vN(String(a).replace(/\s*\/\s*/g,' ')));if(/\(/.test(a))vVar(String(a).replace(/\([^)]*\)/g,'')).forEach(x=>out.add(x));return [...out];
}
function lev(a,b){if(a===b)return 0;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
function vCheck(ein,a){const e=vN(ein);if(!e)return 0;const V=vVar(a);if(V.includes(e))return 2;return V.some(x=>lev(e,x)<=Math.max(1,Math.floor(x.length*.12)))?1:0}
function spTip(o){
  const it=o.q[o.i],L=o.last,lang=it.de?'Englisch':'Deutsch';
  const bar=`<div class="spbar"><span>${Math.min(o.i+1,o.q.length)} von ${o.q.length}</span><span>${o.ok} richtig</span></div><div class="track"><i style="width:${Math.round(o.i/o.q.length*100)}%"></i></div>`;
  if(L)return bar+`<div class="spcard ${L.ok?'yes':'no'}"><p class="hint">${L.it.de?'Deutsch → Englisch':'Englisch → Deutsch'}</p><p class="spq">${esc(L.it.f)}</p>
    ${L.ein?`<p class="tipein">Du: <s>${L.ok?'':esc(L.ein)}</s>${L.ok?esc(L.ein):''}</p>`:''}<p class="tipa"><b>${esc(L.it.a)}</b></p>${L.ok===1?'<p class="hint">Fast richtig.</p>':''}</div>
    <div class="row"><button class="btn hl" type="button" data-act="sp" data-k="weiter" id="spNext">Weiter</button>${!L.ok&&L.ein?'<button class="btn ghost" type="button" data-act="sp" data-k="recht">Ich hatte recht</button>':''}</div>`;
  return bar+`<div class="spcard"><p class="hint">${it.de?'Deutsch → Englisch':'Englisch → Deutsch'}${it.nochmal?' · nochmal':''}</p><p class="spq">${esc(it.f)}</p></div>
  <form class="tipf" data-sptip><input id="tipIn" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Auf ${lang}" aria-label="Übersetzung auf ${lang}"><button class="btn hl" type="submit">Prüfen</button></form>
  <div class="row"><button class="btn ghost sm" type="button" data-act="sp" data-k="weissnicht">Weiß ich nicht</button></div>`;
}
function spTipAct(o,k,v){
  const it=o.q[o.i];
  if(k==='tip'||k==='weissnicht'){if(o.last)return;const r=k==='tip'?vCheck(v,it.a):0;o.last={it,ein:k==='tip'?String(v||'').trim():'',ok:r};if(r){if(!it.nochmal)o.ok++}else{o.fehler.push({t:it.f,x:it.a});if(!it.nochmal)o.q.push(Object.assign({},it,{nochmal:1}))}}
  else if(k==='recht'&&o.last&&!o.last.ok){o.last.ok=2;o.fehler.pop();o.q.pop();if(!it.nochmal)o.ok++}
  else if(k==='weiter'&&o.last){o.last=null;o.i++;if(o.i>=o.q.length)spFertig(o,o.ok,o.n,'auf Anhieb richtig')}
}
function spAct(k,v){
  const o=S.sp;if(!o)return;
  if(k==='neu'){const g=(o.tid?spOf(o.tid):[]).find(x=>x.id===o.id)||S.inhalte.find(x=>x.id===o.id);if(g)spNew(g);route();tickSp();return}
  if(o.done)return;
  if(o.art==='meteor'){mtAct(o,k,v);return}
  if(o.art==='boss'){bsAct(o,k,v);return}
  if(o.art==='paare'&&k==='flip')spFlip(o,+v);
  else if(o.art==='sortieren'){if(k==='sort')spSortPick(o,v);else if(k==='weiter'){o.last=null;if(o.i>=o.q.length)spFertig(o,o.ok,o.q.length,'richtig')}}
  else if(o.art==='gleichung')spGlAct(o,k,v);
  else if(o.art==='atom')spAtomAct(o,k,v);
  else if(o.art==='blitz'&&k==='bl'){if(Date.now()>=o.end){spFertig(o,o.ok,0,'richtig in 60 Sekunden')}else spBlitzPick(o,v)}
  else if(o.art==='tippen')spTipAct(o,k,v);
  route();const n=$('spNext')||$('tipIn');if(n)n.focus({preventScroll:true});
}

/* Lektion: (Video) → Lesen → Selbst erklären → Mini-Check */
function lessonSteps(l){const d=D(l);return (d.video?['video']:[]).concat(['lesen','erklaeren','check'])}
function checkQs(l){const F=fragenOf(l.test_id),own=F.filter(q=>q.lektion===l.id);return (own.length?own:F.filter(q=>q.thema_id===l.thema_id&&!q.lektion)).slice(0,3)}
function lessonVideo(l){
  const v=String(D(l).video||''),m=S.materials.find(x=>x.id===v);if(m)return videoBox(m,(S.tests.find(x=>x.id===l.test_id)||{}).subject);
  const yt=ytId(v);if(yt)return `<div class="th"><iframe src="https://www.youtube-nocookie.com/embed/${yt}?rel=0" title="${esc(l.titel||'Video')}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
  const u=safeUrl(v);return u?`<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Video öffnen (${esc(host(u))})</a>`:'';
}
function viewLesson(t,lid,anchor){
  const l=S.inhalte.find(x=>x.id===lid&&x.typ==='lektion');if(!l||l.test_id!==t.id)return '<p class="empty">Diese Lektion gibt es nicht mehr.</p>';
  const T='#/test/'+encodeURIComponent(t.id),th=thOf(l.thema_id),c=thCol(l.thema_id),L=lessonsOf(t.id,l.thema_id),i=L.indexOf(l),ls=myLs(t.id),steps=lessonSteps(l);
  if(anchor&&/^p\d+$/.test(anchor))S.lstep[lid]=steps.indexOf('lesen');
  const si=Math.min(S.lstep[lid]||0,steps.length-1),st=steps[si],SN={video:'Ansehen',lesen:'Lesen',erklaeren:'Selbst erklären',check:'Mini-Check'};
  const done=!!ls.lektionen[lid];
  let inner='';
  if(st==='video')inner=`<div class="lvid">${lessonVideo(l)}</div><div class="lfoot">${askBtn(lid+'#video')}</div>`;
  else if(st==='lesen'){const ps=parasOf(l.text);inner=`<div class="lread">${ps.map((p,k)=>`<div class="para" id="para-p${k}"><p>${chem(linkify(p).replace(/\n/g,'<br>'))}</p>${askBtn(lid+'#p'+k)}</div>`).join('')||'<p class="empty">Kein Text.</p>'}</div>
    <div class="kiinl"><button class="btn sm ghost" type="button" data-act="kihelp" data-k="einfach" data-id="${esc(lid)}">Erklär mir das einfacher</button><div class="kiout" id="kio-${esc(lid)}"></div></div>`}
  else if(st==='erklaeren')inner=`<label class="fld" for="erkl-${esc(lid)}">Erklär es in eigenen Worten<textarea id="erkl-${esc(lid)}" data-erkl="${esc(lid)}" data-test="${esc(t.id)}" rows="6" maxlength="3000" placeholder="So würde ich es einem Freund erklären …">${esc(ls.erkl[lid]||'')}</textarea></label>
    <div class="kiinl"><button class="btn sm ghost" type="button" data-act="kihelp" data-k="feedback" data-id="${esc(lid)}">Feedback von der KI</button><div class="kiout" id="kio-${esc(lid)}"></div></div>`;
  else{const qs=checkQs(l),ans=S.lcheck[lid]||{};inner=qs.length?qs.map((q,k)=>qBlock(q,ans[q.id],'lpick',lid)).join(''):'<p class="empty">Zu dieser Lektion gibt es keine Fragen.</p>'}
  const last=si===steps.length-1,allAns=checkQs(l).every(q=>(S.lcheck[lid]||{})[q.id]!=null);
  const nextL=L[i+1]||lessonsOf(t.id).find(x=>!ls.lektionen[x.id]&&x!==l);
  return `<div class="lesson" style="--c:${c}">
    <div class="lbar"><a class="back" href="${T}/themen/${encodeURIComponent(l.thema_id||'')}">← ${esc(th?th.titel:'Themen')}</a><span>Lektion ${i+1} von ${L.length}</span></div>
    <div class="track"><i style="width:${Math.round(((i+(done?1:(si)/steps.length)))/Math.max(L.length,1)*100)}%"></i></div>
    <h2>${esc(l.titel||'Lektion '+(i+1))}${done?' <span class="tag">✓ erledigt</span>':''}</h2>
    <ol class="steps">${steps.map((s,k)=>`<li${k===si?' aria-current="step"':k<si?' class="ok"':''}><button type="button" data-act="lstep" data-id="${esc(lid)}" data-v="${k}">${k+1}. ${SN[s]}</button></li>`).join('')}</ol>
    <div class="lstep">${inner}</div>
    <div class="row lnext">${last?`<button class="btn hl" type="button" data-act="ldone" data-id="${esc(lid)}" data-next="${nextL?esc(nextL.id):''}"${allAns?'':' disabled'}>Abschließen &amp; weiter →</button>${allAns?'':'<span class="hint">Erst alle Fragen beantworten.</span>'}`:`<button class="btn hl" type="button" data-act="lstep" data-id="${esc(lid)}" data-v="${si+1}">Weiter →</button>`}</div>
  </div>`;
}
// Antworten gemischt anzeigen: pro Frage feste Reihenfolge, die bei jedem Öffnen der App neu gewürfelt wird.
const Q_SALT=String(Math.random());
function qOrd(id,n,salt){const r=shRnd(shSeed(id+'|'+(salt||Q_SALT))),o=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
// Eine Frage mit sofortiger Begründung (Mini-Check, Üben, Stelle)
function qBlock(q,picked,act,ctx){
  const on=picked!=null;
  return `<div class="qb" id="q-${esc(q.id)}"><h3 class="qq">${fx(q.text)}</h3>
  <div class="opts">${qOrd(q.id,q.a.length).map((k,n)=>`<button class="opt${!on?'':k===q.c?' ok':k===picked?' no':''}" type="button" data-act="${act}" data-q="${esc(q.id)}" data-id="${k}" data-ctx="${esc(ctx||'')}"${on?' disabled':''}><b>${'ABCDEFGH'[n]||n+1}</b><span>${fx(q.a[k])}</span></button>`).join('')}</div>
  ${on?`<div class="fb"><p>${picked===q.c?'<b class="g">Richtig!</b>':`<b class="x">Leider falsch.</b> Richtig ist: ${fx(q.a[q.c])}`}</p>${q.x?`<p>${fx(q.x)}</p>`:''}</div>`:''}
  <div class="lfoot">${askBtn(q.id)}</div></div>`;
}
function answer(tid,qid,ok){const ls=myLs(tid);ls.fragen[qid]={ok,at:ymd(today())};saveLs(tid)}

/* Üben: Karteikarten (Leitner) und Quiz */
/* Vokabel-Sets (daten.sets an Karten): eine Richtung (Deutsch -> Englisch), schwer gewusste zuerst */
const SETS={top50:'Top 50',schwer:'Schwer & kurz'};
function setCards(tid,name){const all=inhOf(tid,'karte').filter(k=>(D(k).sets||[]).includes(name)),de=all.filter(k=>/\.k\d+d$/.test(k.id));return de.length?de:all}
function setQueue(tid,name){const ls=myLs(tid),C=setCards(tid,name).map(k=>k.id),box=id=>((kState(ls,id)||{}).box||0);
  // Noch nicht gewusste zuerst, schon gewusste ans Ende
  return kSpread(shuffle(C.filter(id=>box(id)<1)).concat(shuffle(C.filter(id=>box(id)>=1))))}
const setGelernt=(tid,name)=>{const ls=myLs(tid);return setCards(tid,name).filter(k=>((kState(ls,k.id)||{}).box||0)>=1).length};
function setRow(t){
  const T='#/test/'+encodeURIComponent(t.id),sets=Object.keys(SETS).filter(n=>setCards(t.id,n).length);
  return sets.length?`<div class="setrow">${sets.map(n=>{const C=setCards(t.id,n),ls=myLs(t.id),ok=C.filter(k=>((kState(ls,k.id)||{}).box||0)>=2).length;
    const g=setGelernt(t.id,n);return `<a class="card setc" href="${T}/ueben/karten/set:${n}"><b>${SETS[n]}</b><span>${g} von ${C.length} gelernt</span><i class="setbar"><i style="width:${Math.round(g/C.length*100)}%"></i></i></a>`}).join('')}</div>`:'';
}
function viewUeben(t,a1,a2){
  const T='#/test/'+encodeURIComponent(t.id);
  if(a1==='karten')return viewKarten(t,a2||'');
  if(a1==='quiz')return viewPQuiz(t,a2||'mix');
  if(a1==='spiel')return viewSpiel(t,a2);
  const K=inhOf(t.id,'karte'),due=dueOf(t.id).length,neu=newOf(t.id).length,F=fragenOf(t.id),fe=wrongOf(t.id).length,ths=themenOf(t.id).filter(th=>fragenOf(t.id,th.id).length),qz=quizzesOf(t.id).filter(q=>validQs(q).length);
  const main=due||(!F.length)?'karten':'mix';
  const setH=setRow(t);
  return `${blattCard(t)}${setH}${K.length?`<div class="card ucard">${artSvg('karten')}<div><h3>Karteikarten</h3><p class="hint">${K.length} Karten · ${[due&&due+' fällig',neu&&neu+' neu'].filter(Boolean).join(' · ')||'nichts fällig'}</p></div><a class="btn${main==='karten'?' hl':''}" href="${T}/ueben/karten">${due?'Wiederholen':neu?'Neue Karten lernen':'Alle Karten üben'}</a></div>`:''}
  ${F.length?`<div class="card ucard">${artSvg('quiz')}<div><h3>Quiz</h3><p class="hint">${F.length} Fragen</p></div><div class="row" style="margin-top:0"><a class="btn${main==='mix'?' hl':''}" href="${T}/ueben/quiz/mix">Gemischt</a>${fe?`<a class="btn ghost" href="${T}/ueben/quiz/fehler">Nur Fehler (${fe})</a>`:''}</div>
    ${ths.length>1?`<div class="chips" aria-label="Nach Thema">${ths.map(th=>`<a class="chip" href="${T}/ueben/quiz/thema:${encodeURIComponent(th.id)}"><i class="dot" style="background:${thCol(th.id)}"></i>${esc(th.titel)}</a>`).join('')}</div>`:''}
    ${qz.length?`<p class="hint">Quiz: ${qz.map(q=>`<a href="${T}/ueben/quiz/alt:${encodeURIComponent(q.id)}">${esc(q.title)}</a>`).join(' · ')}</p>`:''}</div>`:''}
  ${F.length>=3?`<div class="card ucard mosim">${artSvg('blitz')}<div><h3>Testsimulation</h3><p class="hint">Bis 20 Fragen, 1 Minute pro Frage, mit Note</p></div><a class="btn" href="${T}/sim">Starten</a></div>`:''}
  ${spOf(t.id).length?`<h2 class="lh2">Spiele</h2>${spGruppen(t)}`:''}
  ${!K.length&&!F.length&&!spOf(t.id).length?'<p class="empty">Noch nichts zum Üben.</p>':''}`;
}
function viewKarten(t,th){
  const T='#/test/'+encodeURIComponent(t.id),key=t.id+'|'+th,ls=myLs(t.id);
  const isSet=String(th).startsWith('set:'),sn=isSet?th.slice(4):'';
  if(isSet&&(!S.kz||S.kz.key!==key))S.kz={key,q:setQueue(t.id,sn),i:0,flip:false,ok:0};
  if(!S.kz||S.kz.key!==key)S.kz={key,q:kSpread(shuffle(dueOf(t.id,th).map(k=>k.id)).concat(shuffle(newOf(t.id,th).slice(0,20).map(k=>k.id)))),i:0,flip:false,ok:0};
  const Z=S.kz,all=isSet?setCards(t.id,sn):inhOf(t.id,'karte',th),back=`<a class="back" href="${th&&!isSet?T+'/themen/'+encodeURIComponent(th):T+'/ueben'}">← ${th&&!isSet?esc((thOf(th)||{}).titel||'Thema'):'Üben'}</a>`;
  if(Z.i>=Z.q.length){
    const nx=all.map(k=>(kState(ls,k.id)||{}).due).filter(Boolean).sort()[0];
    return `${back}<div class="card kdone"><h2>${Z.q.length?'Fertig für heute!':'Nichts fällig'}</h2><p class="hint">${Z.q.length?`${Z.ok} von ${Z.q.length} gewusst.`:''}${nx?` Nächste Wiederholung: ${shortDate(nx)}.`:''}</p><div class="row"><button class="btn hl" type="button" data-act="kall" data-id="${esc(th)}" data-test="${esc(t.id)}">Alle Karten nochmal</button></div></div>`;
  }
  const k=S.inhalte.find(x=>x.id===Z.q[Z.i]);if(!k){Z.i++;return viewKarten(t,th)}
  const s=kState(ls,k.id)||{box:0};
  const gl=isSet?setGelernt(t.id,sn):0,tot=isSet?all.length:Z.q.length;
  return `<div class="ktop">${back}<span class="kcount">${isSet?`${gl}/${tot} gelernt`:`${Z.i+1}/${Z.q.length}`}</span></div><div class="track kbar"><i style="width:${Math.round((isSet?gl/tot:Z.i/Z.q.length)*100)}%"></i></div>
  <div class="kcard${Z.flip?' flip':''}" style="--c:${thCol(k.thema_id)}" data-act="kflip" role="button" tabindex="0" aria-label="Karte umdrehen"><p class="kfront">${fx(k.text)}</p>${Z.flip?`<p class="kback">${fx(D(k).rueckseite||'')}</p>`:''}</div>
  <div class="row kact">${Z.flip?`<button class="btn hl" type="button" data-act="kok" data-id="${esc(k.id)}" data-test="${esc(t.id)}">Gewusst</button><button class="btn ghost" type="button" data-act="kno" data-id="${esc(k.id)}" data-test="${esc(t.id)}">Nochmal</button>`:`<button class="btn hl" type="button" data-act="kflip">Umdrehen</button>`}</div>
  <div class="lfoot">${askBtn(k.id)}</div>`;
}
/* Gleiche Vokabel (beide Richtungen, z. B. .k3e und .k3d) nie direkt hintereinander */
const kBase=id=>String(id).replace(/(\.k\d+)[a-z]$/,'$1');
function kSpread(q,from){
  q=q.slice();const st=from||0,nah=(a,b)=>a!=null&&b!=null&&kBase(a)===kBase(b);
  for(let i=Math.max(st,1);i<q.length;i++){
    if(nah(q[i-1],q[i])||nah(q[i-2],q[i])){
      let j=i+1;while(j<q.length&&(nah(q[i-1],q[j])||nah(q[i-2],q[j])))j++;
      if(j<q.length){const x=q[j];q.splice(j,1);q.splice(i,0,x)}
    }
  }
  return q;
}
/* "Nochmal": erst ein paar Karten später wieder zeigen, nicht neben ihrer anderen Richtung */
function kLater(Z,id){
  const rest=Z.q.length-(Z.i+1);let pos=Z.i+1+Math.min(rest,Math.max(4,Math.round(rest/2)));
  const nah=k=>k!=null&&kBase(k)===kBase(id);
  while(pos<Z.q.length&&(nah(Z.q[pos-1])||nah(Z.q[pos])))pos++;
  Z.q.splice(pos,0,id);
}
function rateCard(tid,id,ok){
  const ls=myLs(tid),s=ls.karten[id]||{box:0},box=ok?Math.min((s.box||0)+1,LEIT.length-1):0;
  ls.karten[id]={box,due:addDays(LEIT[box]),at:ymd(today())};saveLs(tid);
  const Z=S.kz;if(Z){if(ok)Z.ok++;else if(Z.q.slice(Z.i+1).indexOf(id)<0)kLater(Z,id);Z.i++;Z.flip=false}route();
}
function poolFor(tid,mode){
  if(mode==='fehler')return wrongOf(tid);
  if(mode.startsWith('thema:'))return fragenOf(tid,decodeURIComponent(mode.slice(6)));
  return shuffle(fragenOf(tid).slice()).slice(0,10);
}
function viewPQuiz(t,mode){
  const T='#/test/'+encodeURIComponent(t.id),back=`<a class="back" href="${T}/ueben">← Üben</a>`;
  if(mode.startsWith('alt:')){const id=decodeURIComponent(mode.slice(4));if(!S.q||S.q.id!==id)startQuiz(id);return `${back}<div class="player" id="player" aria-live="polite"></div>`}
  const key=t.id+'|'+mode;
  if(!S.pq||S.pq.key!==key){const qs=mode==='fehler'?shuffle(poolFor(t.id,mode).slice()):mode.startsWith('thema:')?shuffle(poolFor(t.id,mode).slice()):poolFor(t.id,mode);S.pq={key,ids:qs.map(q=>q.id),i:0,picked:null,ok:0}}
  const Q=S.pq,F=fragenOf(t.id),title=mode==='fehler'?'Nur Fehler':mode.startsWith('thema:')?((thOf(decodeURIComponent(mode.slice(6)))||{}).titel||'Thema'):'Gemischt';
  if(!Q.ids.length)return `${back}<p class="empty">${mode==='fehler'?'Keine Fehler. Stark!':'Keine Fragen.'}</p>`;
  if(Q.i>=Q.ids.length){const r=Q.ok/Q.ids.length;return `${back}<div class="card"><p class="subj">${esc(title)}</p><div class="score"><b>${Q.ok}</b><span>von ${Q.ids.length} richtig</span></div><div class="track"><i style="width:${Math.round(r*100)}%"></i></div><div class="row"><button class="btn hl" type="button" data-act="pqagain">Nochmal</button></div></div>`}
  const q=F.find(x=>x.id===Q.ids[Q.i]);if(!q){Q.i++;return viewPQuiz(t,mode)}
  return `${back}<div class="kprog"><span>${esc(title)}</span><span>Frage ${Q.i+1} von ${Q.ids.length}</span></div><div class="track"><i style="width:${Math.round((Q.i+(Q.picked!=null?1:0))/Q.ids.length*100)}%"></i></div>
  ${qBlock(q,Q.picked,'ppick',t.id)}${Q.picked!=null?`<div class="row"><button class="btn hl" type="button" data-act="pqnext" id="nextBtn">${Q.i+1<Q.ids.length?'Nächste Frage':'Ergebnis'}</button></div>`:''}`;
}

/* Testsimulation: Fragen aus allen Themen mit Zeitlimit */
const SIM_N=20,SIM_SEK=60;
function stopSim(){if(S.simT){clearInterval(S.simT);S.simT=0}}
function viewSim(t){
  const F=fragenOf(t.id),ls=myLs(t.id),R=S.sim&&S.sim.tid===t.id?S.sim:null;
  if(F.length<3)return '<p class="empty">Für eine Simulation braucht es mindestens 3 Fragen.</p>';
  const hist=ls.sim.slice().reverse();
  const histHtml=hist.length?`<h3 class="lh3">Frühere Versuche</h3><ul class="alist">${hist.slice(0,10).map(h=>`<li><div class="info"><b>Note ${esc(h.note)}</b><span>${shortDate(h.at)} · ${Math.round(h.r*100)} % · ${esc(h.n)} Fragen</span></div></li>`).join('')}</ul>`:'';
  if(!R){const n=Math.min(SIM_N,F.length);return `<div class="card simc"><h2>Testsimulation</h2><p class="hint">${n} Fragen aus allen Themen · ${Math.round(n*SIM_SEK/60)} Minuten</p><div class="row"><button class="btn hl big" type="button" data-act="simgo" data-test="${esc(t.id)}">Simulation starten</button></div></div>${histHtml}`}
  if(R.done){
    const per={};R.ids.forEach((id,k)=>{const q=F.find(x=>x.id===id);if(!q)return;const th=q.thema_id||'';per[th]=per[th]||[0,0];per[th][1]++;if(R.ans[k]===q.c)per[th][0]++});
    const wrong=R.ids.map((id,k)=>({q:F.find(x=>x.id===id),a:R.ans[k]})).filter(x=>x.q&&x.a!==x.q.c);
    return `<div class="card simr"><p class="eyebrow">Ergebnis</p><div class="score"><b>Note ${R.note}</b><span>${R.ok} von ${R.ids.length} richtig · ${Math.round(R.r*100)} %</span></div>
    <div class="per">${Object.entries(per).map(([th,[a,b]])=>`<div class="perr"><span>${esc(th?(thOf(th)||{}).titel||'Thema':'Ohne Thema')}</span><div class="track"><i style="width:${Math.round(a/b*100)}%;background:${th?thCol(th):'var(--acc)'}"></i></div><b>${a}/${b}</b></div>`).join('')}</div>
    <div class="row"><button class="btn hl" type="button" data-act="simnew">Neuer Versuch</button></div></div>
    ${wrong.length?`<h3 class="lh3">Falsch beantwortet</h3>${wrong.map(w=>`<div class="qb"><p class="qq">${esc(w.q.text)}</p><p class="hint">Deine Antwort: ${w.a!=null&&w.a>=0?esc(w.q.a[w.a]):'keine'} · Richtig: <b>${esc(w.q.a[w.q.c])}</b></p>${w.q.x?`<p class="hint">${esc(w.q.x)}</p>`:''}<div class="lfoot">${askBtn(w.q.id)}</div></div>`).join('')}`:''}
    ${histHtml}`;
  }
  const q=F.find(x=>x.id===R.ids[R.i]);
  return `<div class="kprog"><span>Frage ${R.i+1} von ${R.ids.length}</span><span class="simt" id="simt"></span></div><div class="track"><i style="width:${Math.round(R.i/R.ids.length*100)}%"></i></div>
  <div class="qb"><h3 class="qq">${fx(q.text)}</h3><div class="opts">${qOrd(q.id,q.a.length,'sim'+(R.t0||R.start||'')).map((k,n)=>`<button class="opt${R.ans[R.i]===k?' sel':''}" type="button" data-act="simpick" data-id="${k}"><b>${'ABCDEFGH'[n]||n+1}</b><span>${fx(q.a[k])}</span></button>`).join('')}</div></div>
  <div class="row"><button class="btn hl" type="button" data-act="simnext"${R.ans[R.i]==null?' disabled':''}>${R.i+1<R.ids.length?'Weiter':'Abgeben'}</button></div>`;
}
function startSim(tid){const F=shuffle(fragenOf(tid).slice()).slice(0,SIM_N);S.sim={tid,ids:F.map(q=>q.id),i:0,ans:[],end:Date.now()+F.length*SIM_SEK*1000,start:Date.now(),done:false};route()}
function finishSim(){
  const R=S.sim;if(!R||R.done)return;stopSim();const F=fragenOf(R.tid),ls=myLs(R.tid);let ok=0;const th={};
  R.ids.forEach((id,k)=>{const q=F.find(x=>x.id===id);if(!q)return;const good=R.ans[k]===q.c;if(good)ok++;ls.fragen[id]={ok:good,at:ymd(today())};const t=q.thema_id||'';th[t]=th[t]||[0,0];th[t][1]++;if(good)th[t][0]++});
  R.ok=ok;R.r=R.ids.length?ok/R.ids.length:0;R.note=NOTE(R.r);R.done=true;
  ls.sim.push({at:ymd(today()),n:R.ids.length,ok,r:R.r,note:R.note,sek:Math.round((Date.now()-R.start)/1000),th});if(ls.sim.length>30)ls.sim=ls.sim.slice(-30);
  saveLs(R.tid);route();
}
function tickSim(){
  stopSim();const R=S.sim;if(!R||R.done||!$('simt'))return;
  const f=()=>{const el=$('simt');if(!el){stopSim();return}const s=Math.max(0,Math.round((R.end-Date.now())/1000));el.textContent=`⏱ ${Math.floor(s/60)}:${pad(s%60)}`;el.classList.toggle('low',s<60);if(!s)finishSim()};
  f();S.simT=setInterval(f,1000);
}

/* Stelle: einzelner Inhalt (Ziel von "Zur Stelle springen") */
function viewStelle(t,rid){
  const T='#/test/'+encodeURIComponent(t.id),q=fragenOf(t.id).find(x=>x.id===rid),it=S.inhalte.find(x=>x.id===rid);
  const thid=q?q.thema_id:it&&it.thema_id,back=thid&&thOf(thid)?`<a class="back" href="${T}/themen/${encodeURIComponent(thid)}">← ${esc(thOf(thid).titel)}</a>`:`<a class="back" href="${T}">← Lernbereich</a>`;
  if(q)return back+qBlock(q,S.spick[q.id],'spick',t.id);
  if(!it)return back+'<p class="empty">Diesen Inhalt gibt es nicht mehr.</p>';
  if(it.typ==='lektion'){location.replace(T+'/lektion/'+encodeURIComponent(it.id));return ''}
  if(it.typ==='karte')return back+`<div class="kcard flip" style="--c:${thCol(it.thema_id)}"><p class="kfront">${fx(it.text)}</p><p class="kback">${fx(D(it).rueckseite||'')}</p></div><div class="lfoot">${askBtn(it.id)}</div>`;
  return back+`<div class="card"><p>${fx(it.text)}</p><div class="lfoot">${askBtn(it.id)}</div></div>`;
}

/* KI an passenden Stellen: bestehende Funktion "ki" (art: frage) */
async function kiHelp(b){
  const lid=b.dataset.id,l=S.inhalte.find(x=>x.id===lid),box=$('kio-'+lid);if(!l||!box||S.kiBusy)return;
  let frage;
  if(b.dataset.k==='feedback'){const ta=$('erkl-'+lid),txt=ta?ta.value.trim():'';if(txt.length<20){toast('Schreib zuerst ein paar Sätze.');return}
    frage=`Lektion „${l.titel}“. So habe ich es erklärt: „${txt.slice(0,600)}“. Gib mir kurzes Feedback: Was stimmt, was fehlt oder ist falsch?`}
  else frage=`Erklär mir das einfacher, mit einem Beispiel: „${String(l.titel)}: ${parasOf(l.text).join(' ').slice(0,750)}“`;
  S.kiBusy='lern';b.disabled=true;box.innerHTML='<p class="hint">KI denkt nach …</p>';
  try{const r=await api.ki({art:'frage',test_id:l.test_id,thema_id:l.thema_id||undefined,inhalt_id:l.id,frage:frage.slice(0,1000)});box.innerHTML=`<div class="kim ai">${fmtAi(String(r&&r.text||'').trim()||'Keine Antwort.')}</div>`;
    if(r&&typeof r.rest==='number'&&r.rest>=0&&r.rest<=3)toast(r.rest?`Du hast heute noch ${r.rest} KI-${r.rest===1?'Frage':'Fragen'}.`:'Das war deine letzte KI-Frage für heute.')}
  catch(e){box.innerHTML='';toast(errText(e))}
  finally{S.kiBusy=false;if(b.isConnected)b.disabled=false}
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
    const msg=r>=.8?'Stark! Du bist gut vorbereitet.':r>=.5?'Solide!':'Da geht noch was.';
    el.innerHTML=head+`<div class="score"><b>${Q.score}</b><span>von ${n} richtig</span></div><div class="track"><i style="width:${Math.round(r*100)}%"></i></div><p class="msg">${msg}</p>
    ${Q.wrong.length?`<h4>Nochmal ansehen</h4><ul class="wrong">${Q.wrong.filter(i=>qs[i]).map(i=>`<li>${esc(qs[i].q)}<br>Richtig: <b>${esc(qs[i].a[qs[i].c])}</b></li>`).join('')}</ul>`:''}
    <div class="row"><button class="btn pri" type="button" data-act="again">Nochmal spielen</button>${nx&&nx.id!==qz.id?`<button class="btn" type="button" data-act="quiz" data-id="${esc(nx.id)}">Weiter: ${esc(nx.title)}</button>`:''}</div>`;
    return;
  }
  const q=qs[Q.i],perm=Q.perm[Q.i]&&Q.perm[Q.i].length===q.a.length?Q.perm[Q.i]:q.a.map((_,k)=>k),pk=Q.picked,okSlot=perm.indexOf(q.c);
  el.innerHTML=head+`<div class="track"><i style="width:${Math.round((Q.i+(pk>=0?1:0))/n*100)}%"></i></div><h3 class="qq">${esc(q.q)}</h3>
  <div class="opts">${perm.map((o,k)=>`<button class="opt${pk<0?'':k===okSlot?' ok':k===pk?' no':''}" type="button" data-act="pick" data-id="${k}"${pk>=0?' disabled':''}><b>${'ABCDEFGH'[k]||k+1}</b><span>${esc(q.a[o])}</span></button>`).join('')}</div>
  ${pk>=0?`<div class="fb"><p>${pk===okSlot?'<b class="g">Richtig!</b>':`<b class="x">Leider falsch.</b> Richtig ist: ${fx(q.a[q.c])}`}</p>${q.x?`<p>${fx(q.x)}</p>`:''}</div><div class="row"><button class="btn pri" type="button" data-act="next" id="nextBtn">${Q.i+1<n?'Nächste Frage':'Ergebnis anzeigen'}</button></div>`:''}`;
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
  if(Q.done){try{const was=passed(qz,S.me.id),r=await api.insert('quiz_results',{quiz_id:qz.id,score:Q.score,total:n});S.results.push(r);renderPlayer();renderQuizSel();paintProg();if(!was&&passed(qz,S.me.id))toast('Quiz geschafft!')}catch(e){toast('Dein Ergebnis konnte nicht gespeichert werden.')}}
}

/* ---------- KI-Lernhelfer ---------- */
const KI_SUG=['Erklär mir das Thema einfach','Gib mir 3 Übungsaufgaben mit Lösung','Was muss ich mir für den Test merken?'];
// Antwort der KI sicher anzeigen: erst alles escapen, dann nur **fett** und Überschriften-Zeichen umwandeln.
const fmtAi=s=>paras(s).replace(/\*\*([^*<]+)\*\*/g,'<b>$1</b>').replace(/(^|<p>|<br>)#{1,4}\s*/g,'$1');
function kiLog(id){
  const log=S.ki[id]||[];
  const items=log.map((m,i)=>m.role==='user'?`<div class="kim me"><p>${esc(m.content)}</p></div>`:`<div class="kim ai">${fmtAi(m.content)}${id.startsWith('ki:')?`<button type="button" class="kinote" data-act="kinote" data-k="${esc(id)}" data-i="${i}">+ Zu Notizen</button>`:''}</div>`).join('');
  const leer=id.startsWith('ki:')&&S.kiSug?`<div class="kileer"><span class="kibig">${KI_ICO}</span><p>Frag mich etwas.</p><div class="kisug">${S.kiSug.map(q=>`<button class="chip" type="button" data-act="kisug" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`:'<p class="hint">Wähl einen Vorschlag oder schreib deine Frage.</p>';
  return (items||(S.kiBusy===id?'':leer))+(S.kiBusy===id?'<div class="kim ai wait" aria-label="KI denkt nach"><i></i><i></i><i></i></div>':'');
}
/* KI-Reiter (#/ki[/<test>[/<thema>]]): kennt alle Tests, den Lernstoff und die Website */
const KI_ICO='<svg class="kico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z"/></svg>';
function kiSave(){try{const o={};for(const k in S.ki)if(k.startsWith('ki:'))o[k]=S.ki[k].slice(-20);sessionStorage.setItem('lernplan-ki',JSON.stringify(o))}catch(e){}}
function kiLoad(){if(S.kiGeladen)return;S.kiGeladen=1;try{const o=JSON.parse(sessionStorage.getItem('lernplan-ki')||'{}');for(const k in o)if(!S.ki[k])S.ki[k]=o[k]}catch(e){}}
function viewKi(v,tid,thid){
  kiLoad();
  const t=S.tests.find(x=>x.id===tid)||null,ths=t?themenOf(t.id):[],th=ths.find(x=>x.id===thid)||null,key='ki:'+(t?t.id:'')+'|'+(th?th.id:'');
  const ups=upcoming().slice(0,8);if(t&&!ups.includes(t))ups.unshift(t);
  const sug=th?['Erklär mir das Thema einfach','Frag mich ab, eine Frage nach der anderen','Was sind die wichtigsten Punkte?','Gib mir eine Eselsbrücke']
    :t?['Mach mir einen Lernplan bis zum Test','Frag mich ab, eine Frage nach der anderen','Was kommt beim Test dran?','Was ist am schwierigsten?']
    :['Was steht als Nächstes an?','Wie lerne ich am besten für den nächsten Test?','Wie funktioniert die Seite?','Mach mir einen Plan für diese Woche'];
  const href=(a,b)=>'#/ki'+(a?'/'+encodeURIComponent(a)+(b?'/'+encodeURIComponent(b):''):'');
  S.kiSug=sug;
  v.innerHTML=`<section class="band kiband"><div class="wrap narrow kipage">
  <div class="kitop"><div class="chips kictx" aria-label="Worüber?"><a class="chip" href="${href()}" aria-pressed="${!t}">Allgemein</a>${ups.map(x=>`<a class="chip" href="${href(x.id)}" aria-pressed="${t===x}">${esc(x.subject)}${x.title&&x.title!==x.subject?': '+esc(x.title.length>22?x.title.slice(0,21)+'…':x.title):''}</a>`).join('')}</div>
  ${(S.ki[key]||[]).length?`<button class="ibtn" type="button" data-act="kineu" data-id="${esc(key)}" aria-label="Neuer Chat" title="Neuer Chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`:''}</div>
  ${t&&ths.length?`<select id="kiThema" class="kith" data-kith="${esc(t.id)}" aria-label="Abschnitt"><option value="">Ganzer Test</option>${ths.map(x=>`<option value="${esc(x.id)}"${th===x?' selected':''}>${esc(x.titel)}</option>`).join('')}</select>`:''}
  <div class="kichat"><div class="kilog" id="kilog" aria-live="polite" data-key="${esc(key)}">${kiLog(key)}</div>
    <form id="fKi" class="kibar" data-key="${esc(key)}" data-test="${t?esc(t.id):''}" data-thema="${th?esc(th.id):''}" autocomplete="off"><label class="sr" for="kiFrage">Nachricht an die KI</label><textarea id="kiFrage" rows="1" maxlength="1000" required enterkeyhint="send" placeholder="Nachricht …"></textarea><button class="kisend" aria-label="Senden"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>
  </div></div></section>`;
  kiFit();const lg=$('kilog');if(lg)lg.scrollTop=lg.scrollHeight;
}
// KI randlos: Chat füllt alles unter der Kopfleiste.
function kiFit(){const tp=document.querySelector('.top');if(tp)document.documentElement.style.setProperty('--toph',Math.max(0,Math.round(tp.getBoundingClientRect().bottom))+'px')}
window.addEventListener('resize',()=>{if(document.querySelector('.kiband'))kiFit()});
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
  return `<article class="pc">${voteBox('p',p.id,'vote')}</div><a class="pb" href="#/post/${esc(p.id)}"><p class="subj">${dotOf(p.subject)}${esc(p.subject)} · ${esc(uname(p.author_id))} · ${ago(p.created_at)}</p><h3>${esc(p.title)}</h3>${p.bezug&&Array.isArray(p.bezug.pfad)?`<p class="bzmini">↳ ${p.bezug.pfad.filter(Boolean).map(x=>esc(x)).join(' → ')}</p>`:''}<p class="ex">${esc(p.body)}</p><p class="meta">${n} ${n===1?'Kommentar':'Kommentare'}</p></a>${p.author_id===S.me.id||isAdmin()?`<button class="pdel" type="button" data-act="del" data-t="posts" data-id="${esc(p.id)}" aria-label="Beitrag löschen" title="Löschen">${TRASH}</button>`:''}</article>`;
}
function viewForum(v){
  const last=p=>S.comments.filter(c=>c.post_id===p.id).reduce((a,c)=>String(c.created_at)>a?String(c.created_at):a,String(p.created_at));
  const ch=chips(S.posts),ps=S.posts.filter(p=>on(p.subject));
  if(S.fsort==='top')ps.sort((a,b)=>score('p',b.id)-score('p',a.id)||String(b.created_at).localeCompare(String(a.created_at)));
  else if(S.fsort==='aktiv')ps.sort((a,b)=>last(b).localeCompare(last(a)));
  else ps.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  v.innerHTML=`<section class="band"><div class="wrap narrow"><div class="sh"><div><h2>Forum</h2></div><button class="btn pri" type="button" data-act="newpost">${S.newPost?'Schließen':'Neuer Beitrag'}</button></div>
  ${S.newPost?`<form id="fPost" class="card g1" style="margin-bottom:22px"><h3>Neuer Beitrag</h3>
    ${S.askRef?`<div class="bzwrap"><p class="hint">Bezug (wird angehängt)</p>${bezugBox(S.askRef)}</div>${S.posts.some(p=>p.inhalt_id===S.askRef.inhalt_id)?askList(S.askRef.inhalt_id).replace(/<button[^]*<\/button>/,''):''}`:''}
    <div class="g2"><label class="fld" for="pSubj">Fach<select id="pSubj">${subjOpts(S.askRef?S.askSubj:S.filter!=='Alle'?S.filter:'Allgemein')}</select></label></div>
    <label class="fld" for="pTitle">Überschrift<input id="pTitle" type="text" maxlength="150" required placeholder="Worum geht es?"${S.askRef?` value="${esc(('Frage zu: '+S.askRef.text).slice(0,90))}"`:''}></label>
    <label class="fld" for="pBody">${S.askRef?'Deine Frage':'Text'}<textarea id="pBody" rows="5" maxlength="5000" required placeholder="${S.askRef?'Was genau verstehst du nicht?':'Beschreib deine Frage so genau wie möglich.'}"></textarea></label>
    <div class="row" style="margin-top:0"><button class="btn pri">Posten</button><label class="kichk"><input type="checkbox" id="pKi" checked> KI antwortet auch</label></div></form>`:''}
  <div class="frow">${ch}<div class="seg" role="group" aria-label="Sortieren">${[['neu','Neu'],['top','Top'],['aktiv','Aktiv']].map(([k,l])=>`<button type="button" data-act="fsort" data-id="${k}" aria-pressed="${S.fsort===k}">${l}</button>`).join('')}</div></div>
  <div class="plist">${ps.length?ps.map(postCard).join(''):`<p class="empty">Noch keine Beiträge${S.filter!=='Alle'?' in '+esc(S.filter):''}. Stell die erste Frage!</p>`}</div></div></section>`;
  if(S.newPost&&!document.activeElement.closest('#fPost')){const f=S.askRef?$('pBody'):$('pTitle');if(f)f.focus({preventScroll:true})}
}
function viewPost(v,id){
  const p=S.posts.find(x=>x.id===id);
  if(!p){v.innerHTML=`<section class="band"><div class="wrap narrow"><a class="back" href="#/forum">← Zurück zum Forum</a><p class="empty">Diesen Beitrag gibt es nicht mehr.</p></div></section>`;return}
  const cs=S.comments.filter(c=>c.post_id===id),kids={};
  cs.forEach(c=>{const k=c.parent_id||'root';(kids[k]=kids[k]||[]).push(c)});
  const sortC=a=>a.sort((x,y)=>score('c',y.id)-score('c',x.id)||String(x.created_at).localeCompare(String(y.created_at)));
  const node=(c,d)=>{const ch=sortC(kids[c.id]||[]),cid=esc(c.id),del=c.author_id===S.me.id||isAdmin();
    return `<div class="cm${c.ki?' kic':''}" id="c-${cid}"><p class="meta">${c.ki?`<b class="kiname">${KI_ICO}KI</b> · für ${esc(uname(c.author_id))}`:`<b>${esc(uname(c.author_id))}</b>`} · ${ago(c.created_at)}</p>${c.ki?`<div class="body">${fmtAi(c.body)}</div>`:`<p class="body">${esc(c.body)}</p>`}
    ${voteBox('c',c.id,'cact')}<button class="lnk" type="button" data-act="reply" data-id="${cid}">Antworten</button>${c.ki?'':`<button class="lnk" type="button" data-act="kiforum" data-id="${esc(p.id)}" data-c="${cid}"${S.kiForum?' disabled':''}>KI fragen</button>`}${del?`<button class="lnk del" type="button" data-act="del" data-t="comments" data-id="${cid}">Löschen</button>`:''}</div>
    ${S.replyTo===c.id?`<form class="cform" data-post="${esc(p.id)}" data-parent="${cid}"><label class="sr" for="r-${cid}">Antwort an ${esc(uname(c.author_id))}</label><textarea id="r-${cid}" rows="2" maxlength="3000" required placeholder="Deine Antwort …"></textarea><div class="row"><button class="btn pri sm">Antworten</button><button class="btn sm" type="button" data-act="reply" data-id="">Abbrechen</button></div></form>`:''}
    ${S.kiForum&&S.kiForum.c===c.id?KI_WAIT:''}
    ${ch.length?`<div class="${d<5?'kids':''}">${ch.map(x=>node(x,d+1)).join('')}</div>`:''}</div>`};
  const canDel=p.author_id===S.me.id||isAdmin();
  v.innerHTML=`<section class="band"><div class="wrap narrow"><a class="back" href="#/forum">← Zurück zum Forum</a>
  <article class="pc big">${voteBox('p',p.id,'vote')}</div><div class="pb"><p class="subj">${dotOf(p.subject)}${esc(p.subject)} · ${esc(uname(p.author_id))} · ${ago(p.created_at)}</p>${p.bezug?bezugBox(p.bezug,{jump:true,check:true}):''}<h1>${esc(p.title)}</h1><p class="body">${esc(p.body)}</p>
  ${canDel?`<div class="row"><button class="btn sm del" type="button" data-act="del" data-t="posts" data-id="${esc(p.id)}">Beitrag löschen</button></div>`:''}</div></article>
  <div class="chrow"><h3 class="chead">${cs.length?`${cs.length} ${cs.length===1?'Kommentar':'Kommentare'}`:'Noch keine Kommentare'}</h3><button class="btn sm" type="button" data-act="kiforum" data-id="${esc(p.id)}" data-c=""${S.kiForum?' disabled':''}>${KI_ICO}KI antworten lassen</button></div>
  <div class="thread">${sortC(kids.root||[]).map(c=>node(c,0)).join('')}${S.kiForum&&S.kiForum.p===p.id&&!S.kiForum.c?KI_WAIT:''}</div>
  <form class="cform cnew" data-post="${esc(p.id)}" data-parent=""><label class="sr" for="c-root">Kommentar schreiben</label><textarea id="c-root" rows="2" maxlength="3000" required placeholder="Weißt du die Antwort? Schreib einen Kommentar …"></textarea><div class="row"><button class="btn pri">Kommentieren</button></div></form></div></section>`;
  if(S.replyTo&&$('r-'+S.replyTo))$('r-'+S.replyTo).focus({preventScroll:true});
}
const KI_WAIT='<div class="cm kic kiwait"><p class="meta"><b class="kiname">KI</b> schreibt …</p><p class="dots"><i></i><i></i><i></i></p></div>';
async function kiForum(pid,cid){
  if(S.kiForum)return;S.kiForum={p:pid,c:cid||''};route();
  try{const r=await api.ki({art:'forum',post_id:pid,comment_id:cid||undefined});
    if(r&&r.kommentar){S.comments.push(r.kommentar);notify('comment',r.kommentar.id)}
    if(r&&typeof r.rest==='number'&&r.rest>=0&&r.rest<=3)toast(r.rest?`Du hast heute noch ${r.rest} KI-${r.rest===1?'Frage':'Fragen'}.`:'Das war deine letzte KI-Frage für heute.')}
  catch(e){toast(errText(e))}
  finally{S.kiForum=null;route()}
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
/* ---------- Shorties: Lern-Clips zum Hochwischen, automatisch aus Karten, Fragen und Lektionen ---------- */
function shRnd(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shSeed=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const shC={};
// Automatische Lern-Clips aus Karten, Fragen und Lektionen: kommen nach den Videos.
const shA={};
function shAuto(){
  const key=S.inhalte.length+':'+S.tests.length+':'+ymd(today());if(shA.key===key)return shA.p;
  const t0=ymd(today()),up=S.tests.filter(t=>String(t.date)>=t0).sort(byDate),tests=up.length?up:S.tests.slice();
  const R=shRnd(shSeed(ymd(today())+(S.me&&S.me.id))),out=[];
  tests.forEach((t,ti)=>{const w=ti*.35,add=o=>out.push(Object.assign(o,{tid:t.id,o:R()+w}));
    inhOf(t.id,'karte').forEach(k=>{if(/\.k\d+d$/.test(k.id))return;const b=String(D(k).rueckseite||'').trim();if(k.text&&b)add({sid:k.id,typ:'karte',th:k.thema_id,f:String(k.text),b})});
    fragenOf(t.id).forEach(q=>{if(q.text.length<=220&&q.a.every(a=>String(a).length<=120))add({sid:q.id,typ:'quiz',th:q.thema_id,q})});
    inhOf(t.id,'lektion').forEach(l=>parasOf(l.text).forEach((p,i)=>{if(p.length>=50&&p.length<=280)add({sid:l.id+'#p'+i,typ:'fakt',th:l.thema_id,titel:l.titel||'',text:p})}));
    inhOf(t.id,'aussage').forEach(a=>{if(a.text&&a.text.length<=280)add({sid:a.id,typ:'fakt',th:a.thema_id,titel:a.titel||'',text:String(a.text)})});
  });
  out.sort((a,b)=>a.o-b.o);
  // Nicht dreimal hintereinander dieselbe Art.
  for(let i=2;i<out.length;i++)if(out[i].typ===out[i-1].typ&&out[i].typ===out[i-2].typ){const j=out.findIndex((x,k)=>k>i&&x.typ!==out[i].typ);if(j>0){const [x]=out.splice(j,1);out.splice(i,0,x)}}
  shA.key=key;shA.p=out;return out;
}
function shPool(){
  // Zuerst die hochgeladenen Lernvideos (Art "shorty", nach Titel), danach die automatischen Clips.
  const key=S.materials.length+':'+Object.keys(S.urls||{}).length+':'+S.inhalte.length+':'+ymd(today());if(shC.key===key)return shC.p;
  const out=[];S.tests.slice().sort(byDate).forEach(t=>shortsOf(t.id).forEach(m=>{const u=m.storage_path&&(S.urls||{})[m.storage_path];if(u)out.push({sid:'v:'+m.id,typ:'video',tid:t.id,titel:m.title||'',url:u,path:m.storage_path})}));
  out.push(...shAuto());
  shC.key=key;shC.p=out;return out;
}
const shLikes=sid=>(S.shr||[]).filter(r=>r.sid===sid&&r.art==='like').length;
const shHas=(sid,art)=>(S.shr||[]).some(r=>r.sid===sid&&r.art===art&&r.user_id===S.me.id);
const shKom=sid=>(S.shk||[]).filter(k=>k.sid===sid);
const SHI={
  like:'<path d="M12 20.5s-7.5-4.6-9.4-9.2C1.2 7.8 3.6 4.5 7 4.5c2 0 3.6 1 5 2.8 1.4-1.8 3-2.8 5-2.8 3.4 0 5.8 3.3 4.4 6.8-1.9 4.6-9.4 9.2-9.4 9.2z"/>',
  kom:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>',
  merk:'<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>',
  teil:'<path d="M14 4l7 7-7 7M21 11h-9a8 8 0 0 0-8 8"/>',
  ki:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'};
const shTonIco=()=>S.shMute!==false?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const shIco=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SHI[k]}</svg>`;
function shSlide(x,i){
  const t=S.tests.find(y=>y.id===x.tid)||{},th=thOf(x.th),c=col(t.subject),lk=shLikes(x.sid),km=shKom(x.sid).length,me=shHas(x.sid,'like'),mk=shHas(x.sid,'merk');
  const lab={karte:'Karteikarte',quiz:'Quiz',fakt:'Wusstest du?',video:'Video'}[x.typ];
  let body='';
  if(x.typ==='karte')body=`<button type="button" class="shcard" data-act="shflip" aria-label="Karte umdrehen"><span class="shf"><small>Vorderseite</small><b>${fx(x.f)}</b><em>Antippen zum Umdrehen</em></span><span class="shb"><small>Rückseite</small><b>${fx(x.b)}</b></span></button>`;
  else if(x.typ==='quiz'){const q=x.q,opts=qOrd(x.sid,q.a.length).map(k=>({a:q.a[k],k}));
    body=`<div class="shquiz" data-sid="${esc(x.sid)}" data-c="${q.c}"><p class="shqf">${fx(q.text)}</p><div class="shopts">${opts.map(o=>`<button type="button" class="shopt" data-act="shq" data-k="${o.k}">${fx(o.a)}</button>`).join('')}</div><p class="shx" hidden>${q.x?fx(q.x):''}</p></div>`}
  else if(x.typ==='video')body=`<video class="shvid" data-src="${esc(x.url)}" data-path="${esc(x.path||'')}" playsinline loop muted preload="none"></video><span class="shlad" aria-hidden="true"></span><span class="shpause" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><button type="button" class="shton" data-act="shton" aria-label="Ton an oder aus">${shTonIco()}</button>${x.titel?`<p class="shvt">${esc(x.titel.replace(/^\s*\d+\s*[-–.:]\s*/,''))}</p>`:''}`;
  else body=`<div class="shfakt">${x.titel?`<small>${esc(x.titel)}</small>`:''}<p>${fx(x.text)}</p></div>`;
  return `<article class="shz sh-${x.typ}" data-sid="${esc(x.sid)}" data-tid="${esc(x.tid)}" style="--c:${c}">
    <div class="shprog"><i></i></div>
    <div class="shmeta"><span class="shtyp">${lab}</span><span>${esc(t.subject||'')}${th?' · '+esc(th.titel):''}</span></div>
    <div class="shbody">${body}</div>
    <div class="shacts">
      <button type="button" class="${me?'on':''}" data-act="shlike" aria-pressed="${me}" aria-label="Gefällt mir">${shIco('like')}<span>${lk||''}</span></button>
      <button type="button" data-act="shkom" aria-label="Kommentare">${shIco('kom')}<span>${km||''}</span></button>
      <button type="button" class="${mk?'on':''}" data-act="shmerk" aria-pressed="${mk}" aria-label="Merken">${shIco('merk')}<span>${mk?'Gemerkt':''}</span></button>
      <button type="button" data-act="shteil" aria-label="Teilen">${shIco('teil')}</button>
      ${x.typ==='video'?'':`<button type="button" data-act="shki" aria-label="KI fragen">${shIco('ki')}<span>KI</span></button>`}
    </div>
    ${i===0?'<p class="shhint">Wisch hoch<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></p>':''}
  </article>`;
}
function shList(f){
  let L=shPool();
  if(f==='gemerkt'){const M=(S.shr||[]).filter(r=>r.art==='merk'&&r.user_id===S.me.id).map(r=>r.sid);L=M.map(s=>L.find(x=>x.sid===s)).filter(Boolean).reverse()}
  else if(f&&f!=='s')L=L.filter(x=>x.tid===f);
  return L;
}
function shSection(L,chips,leer,inl){
  S.shL=L;S.shN=Math.min(L.length,20);
  return `<section class="shband${inl?' inl':''}" data-noptr><div class="shtop"><div class="chips">${chips}</div></div>
  <div class="shfeed" id="shFeed">${L.length?L.slice(0,S.shN).map(shSlide).join(''):`<div class="shleer"><p>${leer}</p></div>`}</div>
  <div class="shsheet" id="shSheet" hidden></div></section>`;
}
// Im Test: Höhe so, dass der Feed genau zwischen Unternavigation und unterer Leiste passt.
function shFit(){const el=document.querySelector('.shband.inl');if(!el)return;const ln=document.querySelector('.lnav'),fx_=ln&&getComputedStyle(ln).position==='fixed'?ln.getBoundingClientRect().height:0;el.style.height=Math.max(320,innerHeight-el.getBoundingClientRect().top-fx_)+'px'}
addEventListener('resize',()=>shFit());
function viewShorties(v,f,sid){
  // Alte Links (#/shorties/s/<sid>) führen in den passenden Test.
  const x=f==='s'&&sid?shPool().find(y=>y.sid===sid):null,t0=ymd(today());
  if(x){location.replace('#/test/'+encodeURIComponent(x.tid)+'/shorties/'+encodeURIComponent(sid));return}
  const u=S.tests.filter(t=>String(t.date)>=t0&&shPool().some(y=>y.tid===t.id)).sort(byDate)[0];
  location.replace(u?'#/test/'+encodeURIComponent(u.id)+'/shorties':'#/');
}
let shIO=null,shFlipT=0;
// Nur das sichtbare Video läuft. Ton geht erst nach einem Tippen (iPhone erlaubt sonst kein Abspielen).
/* Videos laden: Nur um das sichtbare Video herum wird geladen (eins zurück, zwei bzw. bei langsamem Netz eins voraus).
   Weiter entfernte Videos geben ihren Speicher frei (das iPhone schafft nur wenige Videos gleichzeitig).
   Abgelaufene Links werden einmal neu geholt. Nur das sichtbare Video läuft. */
const shNetz=()=>{const c=navigator.connection;return c&&(c.saveData||/(^|-)2g|3g/.test(c.effectiveType||''))?'langsam':'gut'};
function shVid(v){if(v._init)return;v._init=1;const el=v.closest('.shz');
  ['waiting','stalled','loadstart'].forEach(ev=>v.addEventListener(ev,()=>{if(el.classList.contains('on')&&!el.classList.contains('pausiert'))el.classList.add('lad')}));
  ['playing','canplay','pause'].forEach(ev=>v.addEventListener(ev,()=>el.classList.remove('lad')));
  v.addEventListener('playing',()=>el.classList.remove('pausiert'));
  const bar=el.querySelector('.shprog i');v.addEventListener('timeupdate',()=>{if(bar&&v.duration)bar.style.width=(v.currentTime/v.duration*100)+'%'});
  v.addEventListener('error',async()=>{if(!v.getAttribute('src')||v.dataset.neu||!v.dataset.path)return;v.dataset.neu=1;
    try{const u=(await api.urls([v.dataset.path]))[v.dataset.path];if(!u)return;S.urls[v.dataset.path]=u;v.dataset.src=u;const t=v.currentTime;v.src=u;v.currentTime=t||0;if(el.classList.contains('on')&&!el.classList.contains('pausiert'))v.play().catch(()=>{})}catch(e){}})}
// Vorausladen: Die nächsten Videos werden nacheinander komplett heruntergeladen (eins nach dem anderen,
// damit das laufende Video nicht stockt) und als lokale Kopie eingesetzt. So starten sie beim Wischen sofort.
const shBlob=new Map();let shLadeQ=[],shLaedt=false;
const shVor=()=>shNetz()==='langsam'?1:4;
function shSrc(v){const b=shBlob.get(v.dataset.path);return b&&b.url?b.url:v.dataset.src}
async function shLadeNaechste(){if(shLaedt)return;const v=shLadeQ.shift();if(!v)return;const path=v.dataset.path;
  if(!path||shBlob.has(path)||!document.body.contains(v)){shLadeNaechste();return}
  shLaedt=true;const e={url:'',ctl:new AbortController()};shBlob.set(path,e);
  try{const r=await fetch(v.dataset.src,{signal:e.ctl.signal});if(!r.ok)throw new Error(r.status);const bl=await r.blob();e.url=URL.createObjectURL(bl);
    // Liegt das Video noch nicht im Bild, gleich die lokale Kopie einsetzen.
    document.querySelectorAll('video.shvid').forEach(x=>{if(x.dataset.path===path&&x.getAttribute('src')!==e.url&&(x.paused||!x.closest('.shz.on'))&&!x.closest('.shz.on')){x.src=e.url;x.preload='auto'}})}
  catch(err){shBlob.delete(path)}
  finally{shLaedt=false;shLadeNaechste()}}
function shFenster(feed,el){const K=[...feed.children],idx=K.indexOf(el),vor=shVor(),behalt=new Set();shLadeQ=[];
  K.forEach((c,k)=>{const v=c.querySelector&&c.querySelector('video.shvid');if(!v)return;const d=k-idx;
    if(d>=-1&&d<=vor){shVid(v);behalt.add(v.dataset.path);const want=shSrc(v);if(!v.getAttribute('src')||(d!==0&&v.getAttribute('src')!==want))v.src=want;v.preload=d>=0&&d<=1?'auto':'metadata';if(d>0&&shNetz()!=='langsam')shLadeQ.push(v)}
    else if((d<-2||d>vor+1)&&v.getAttribute('src')){v.pause();v.removeAttribute('src');v.load();c.classList.remove('lad')}
    if(d>=-2&&d<=vor+1&&v.dataset.path)behalt.add(v.dataset.path)});
  // Speicher sparen: lokale Kopien weit weg wieder freigeben, laufende Downloads dorthin abbrechen.
  for(const [p,e] of shBlob){if(behalt.has(p))continue;if(e.url){document.querySelectorAll('video.shvid').forEach(x=>{if(x.getAttribute('src')===e.url){x.removeAttribute('src');x.load()}});URL.revokeObjectURL(e.url)}else e.ctl.abort();shBlob.delete(p)}
  shLadeNaechste()}
function shPlay(feed,el){feed.querySelectorAll('video.shvid').forEach(v=>{if(!el.contains(v)&&!v.paused)v.pause()});
  shFenster(feed,el);
  const v=el.querySelector('video.shvid');if(!v)return;el.classList.remove('pausiert');v.muted=S.shMute!==false;
  if(v.readyState<3)el.classList.add('lad');
  const p=v.play();if(p&&p.catch)p.catch(()=>{if(!v.muted){v.muted=true;S.shMute=true;shTonAll();v.play().catch(()=>{})}})}
function shPause(el){const v=el.querySelector('video.shvid');if(!v)return;
  if(v.paused){el.classList.remove('pausiert');v.play().catch(()=>{})}else{v.pause();el.classList.add('pausiert')}}
function shTonAll(){document.querySelectorAll('.shton').forEach(b=>b.innerHTML=shTonIco())}
function shObserve(){
  const feed=$('shFeed');if(!feed)return;if(shIO)shIO.disconnect();
  shIO=new IntersectionObserver(es=>es.forEach(e=>{const el=e.target;if(e.isIntersecting&&e.intersectionRatio>.6){feed.querySelectorAll('.shz.on').forEach(x=>{if(x!==el)x.classList.remove('on')});el.classList.add('on');S.shCur=el.dataset.sid;shPlay(feed,el);
    clearTimeout(shFlipT);if(el.classList.contains('sh-karte'))shFlipT=setTimeout(()=>{if(el.classList.contains('on'))el.classList.add('flip')},4000);
    const idx=[...feed.children].indexOf(el);if(idx>=S.shN-4&&S.shN<S.shL.length){const n=S.shN;S.shN=Math.min(S.shL.length,n+20);feed.insertAdjacentHTML('beforeend',S.shL.slice(n,S.shN).map((x,k)=>shSlide(x,n+k)).join(''));[...feed.children].slice(n).forEach(c=>shIO.observe(c))}}}),{root:feed,threshold:[.6]});
  [...feed.children].forEach(c=>shIO.observe(c));
}
function shPaint(el){const sid=el.dataset.sid,b=k=>el.querySelector(`[data-act=${k}]`);
  const L=b('shlike'),me=shHas(sid,'like');L.classList.toggle('on',me);L.setAttribute('aria-pressed',me);L.querySelector('span').textContent=shLikes(sid)||'';
  const M=b('shmerk'),mk=shHas(sid,'merk');M.classList.toggle('on',mk);M.setAttribute('aria-pressed',mk);M.querySelector('span').textContent=mk?'Gemerkt':'';
  b('shkom').querySelector('span').textContent=shKom(sid).length||''}
async function shReact(el,art){
  const sid=el.dataset.sid,tid=el.dataset.tid,has=shHas(sid,art);S.shr=S.shr||[];
  if(has)S.shr=S.shr.filter(r=>!(r.sid===sid&&r.art===art&&r.user_id===S.me.id));else S.shr.push({user_id:S.me.id,sid,art,test_id:tid});
  shPaint(el);if(art==='like'&&!has){const h=el.querySelector('[data-act=shlike]');h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop')}
  try{if(has)await api.unreact(sid,art);else await api.insert('shorty_reaktion',{sid,art,test_id:tid||null})}
  catch(e){toast(errText(e));if(has)S.shr.push({user_id:S.me.id,sid,art,test_id:tid});else S.shr=S.shr.filter(r=>!(r.sid===sid&&r.art===art&&r.user_id===S.me.id));shPaint(el)}
}
function shSheet(sid){
  const sh=$('shSheet');if(!sh)return;const K=shKom(sid).slice().sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  sh.dataset.sid=sid;sh.hidden=false;
  sh.innerHTML=`<div class="shsbg" data-act="shzu"></div><div class="shs" role="dialog" aria-label="Kommentare"><div class="shsh"><b>${K.length} ${K.length===1?'Kommentar':'Kommentare'}</b><button type="button" class="ibtn" data-act="shzu" aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="shsl">${K.length?K.map(k=>`<div class="shk"><span class="sav sm">${esc(uname(k.author_id).slice(0,1).toUpperCase())}</span><div><p><b>${esc(uname(k.author_id))}</b> <small>${esc(ago(k.created_at))}</small></p><p>${linkify(k.body)}</p></div>${k.author_id===S.me.id||isAdmin()?`<button type="button" class="ibtn del" data-act="shkdel" data-id="${esc(k.id)}" aria-label="Kommentar löschen">${TRASH}</button>`:''}</div>`).join(''):'<p class="empty">Noch keine Kommentare. Schreib den ersten!</p>'}</div>
  <form id="fShk" class="shsf" autocomplete="off"><label class="sr" for="shkIn">Kommentar</label><input id="shkIn" type="text" maxlength="1000" required placeholder="Kommentar schreiben …"><button class="btn hl sm">Senden</button></form></div>`;
}
// Doppeltippen auf einen Clip = Liken (wie bei Reels). Ein Herz erscheint an der Stelle.
let shTap=null;
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.shz');if(!el||e.target.closest('.shacts,.shopt,.shsheet,a,input,textarea')){shTap=null;return}
  const now=Date.now();
  if(shTap&&shTap.el===el&&now-shTap.t<350&&Math.hypot(e.clientX-shTap.x,e.clientY-shTap.y)<60){clearTimeout(shTap.tm);shTap=null;
    if(!shHas(el.dataset.sid,'like'))shReact(el,'like');
    const r=el.getBoundingClientRect(),h=document.createElement('div');h.className='shheart';h.style.left=(e.clientX-r.left)+'px';h.style.top=(e.clientY-r.top)+'px';
    h.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.5 1.1 5.2 3 1.7-1.9 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
    el.appendChild(h);setTimeout(()=>h.remove(),900)}
  else{shTap={el,t:now,x:e.clientX,y:e.clientY};if(el.classList.contains('sh-video')&&!e.target.closest('.shton'))shTap.tm=setTimeout(()=>shPause(el),280)}},true);
function shAct(a,b){
  const el=b.closest('.shz');
  if(a==='shflip'&&el){el.classList.toggle('flip');clearTimeout(shFlipT)}
  else if(a==='shton'){S.shMute=S.shMute===false;document.querySelectorAll('video.shvid').forEach(v=>v.muted=S.shMute);shTonAll();const v=el&&el.querySelector('video.shvid');if(v&&v.paused)v.play().catch(()=>{})}
  else if(a==='shq'&&el){const w=b.closest('.shquiz');if(w.dataset.done)return;w.dataset.done=1;const ok=+b.dataset.k===+w.dataset.c;
    w.querySelectorAll('.shopt').forEach(o=>{o.disabled=true;if(+o.dataset.k===+w.dataset.c)o.classList.add('ok')});if(!ok)b.classList.add('no');
    const x=w.querySelector('.shx');if(x&&x.innerHTML)x.hidden=false;el.classList.add(ok?'gut':'schlecht');
    const tid=el.dataset.tid,ls=myLs(tid);ls.fragen[w.dataset.sid]={ok,at:ymd(today())};saveLs(tid)}
  else if(a==='shlike'&&el)shReact(el,'like');
  else if(a==='shmerk'&&el)shReact(el,'merk');
  else if(a==='shkom'&&el)shSheet(el.dataset.sid);
  else if(a==='shzu'){const s=$('shSheet');if(s){s.hidden=true;s.innerHTML=''}}
  else if(a==='shki'&&el)startKi(el.dataset.sid);
  else if(a==='shteil'&&el){const url=location.origin+location.pathname+'#/test/'+encodeURIComponent(el.dataset.tid)+'/shorties/'+encodeURIComponent(el.dataset.sid);
    if(navigator.share)navigator.share({title:'Lernplan Shortie',url}).catch(()=>{});else navigator.clipboard.writeText(url).then(()=>toast('Link kopiert.')).catch(()=>toast(url))}
  else if(a==='shkdel'){const id=b.dataset.id,s=$('shSheet');if(!b.dataset.armed){b.dataset.armed='1';b.innerHTML='Löschen?';setTimeout(()=>{if(document.contains(b)){delete b.dataset.armed;b.innerHTML=TRASH}},4000);return}
    api.remove('shorty_kommentare',id).then(()=>{S.shk=S.shk.filter(k=>k.id!==id);if(s&&s.dataset.sid){shSheet(s.dataset.sid);const sl=document.querySelector(`.shz[data-sid="${CSS.escape(s.dataset.sid)}"]`);if(sl)shPaint(sl)}}).catch(e=>toast(errText(e)))}
}
async function shKomSend(){
  const s=$('shSheet'),i=$('shkIn');if(!s||!i||!i.value.trim())return;const sid=s.dataset.sid,el=document.querySelector(`.shz[data-sid="${CSS.escape(sid)}"]`);
  try{const r=await api.insert('shorty_kommentare',{sid,test_id:el?el.dataset.tid:null,body:i.value.trim()});S.shk=(S.shk||[]).concat(r);shSheet(sid);if(el)shPaint(el);const sl=document.querySelector('.shsl');if(sl)sl.scrollTop=sl.scrollHeight}
  catch(e){toast(errText(e))}
}
/* ---------- Admin: Übersicht mit Statistiken ---------- */
const dayK=n=>{const d=today();d.setDate(d.getDate()-n);return ymd(d)};
const pct=(a,b)=>b?Math.round(a/b*100):0;
const fmtN=n=>Number(n||0).toLocaleString('de-AT');
function tageSerie(tage){const T=new Set(tage);let n=0,i=T.has(dayK(0))?0:1;while(T.has(dayK(i))){n++;i++}return n}
// Alles pro Person aus dem Lernstand aller Tests zusammenzählen.
function statPersonen(){
  const mem=S.profiles.filter(p=>p.approved),M={};
  mem.forEach(p=>M[p.id]={p,tage:new Set(),karten:0,kartenAll:0,lek:0,fr:0,frOk:0,sims:[],spiele:0,last:'',posts:0,kom:0,ki:0});
  S.lern.forEach(r=>{const m=M[r.user_id];if(!m)return;const d=mergeLs(r.daten);
    d.tage.forEach(t=>m.tage.add(t));
    Object.values(d.karten).forEach(k=>{m.kartenAll++;if(k&&k.box>=1)m.karten++});
    m.lek+=Object.values(d.lektionen).filter(x=>x&&x.done).length;
    Object.values(d.fragen).forEach(f=>{m.fr++;if(f&&f.ok)m.frOk++});
    d.sim.forEach(s=>{if(s&&s.note)m.sims.push(+s.note)});
    Object.values(d.spiele).forEach(g=>m.spiele+=+(g&&g.n)||0);
    if(String(r.updated_at||'')>m.last)m.last=String(r.updated_at||'')});
  S.posts.forEach(x=>{if(M[x.author_id])M[x.author_id].posts++});
  S.comments.forEach(x=>{if(M[x.author_id]&&!x.ki)M[x.author_id].kom++});
  const ki=(S.kiStat&&S.kiStat.personen)||{};for(const id in ki)if(M[id])M[id].ki=+ki[id]||0;
  return Object.values(M).map(m=>{const T=[...m.tage];return Object.assign(m,{serie:tageSerie(T),t30:T.filter(t=>t>=dayK(29)).length,t7:T.filter(t=>t>=dayK(6)).length,lastDay:T.sort().pop()||'',quote:m.fr?pct(m.frOk,m.fr):null,note:m.sims.length?Math.round(m.sims.reduce((a,b)=>a+b,0)/m.sims.length*10)/10:null})});
}
// Balkendiagramm als SVG, flach.
function barChart(vals,labels,opt){
  opt=opt||{};const max=Math.max(1,...vals),n=vals.length;
  return `<div class="bchart" style="--bc:${opt.c||'var(--acc)'}" role="img" aria-label="${esc(opt.aria||'Diagramm')}"><div class="bcols">${vals.map((v,i)=>`<span title="${esc(labels[i])}: ${v}"><i style="height:${v?Math.max(2,v/max*100):0}%"></i>${opt.zahl?`<b>${v}</b>`:''}</span>`).join('')}</div><div class="blabs">${labels.map((l,i)=>`<span>${(opt.every?i%opt.every===0||i===n-1:true)?esc(opt.short?opt.short(l):l):''}</span>`).join('')}</div></div>`;
}
const kpi=(v,l,sub,hot,href)=>`<${href?`a href="${href}"`:'div'} class="kpi${hot?' hot':''}"><b>${v}</b><span>${esc(l)}</span>${sub?`<small>${sub}</small>`:''}</${href?'a':'div'}>`;
const sbox=(t,body,cls)=>`<section class="sbox${cls?' '+cls:''}"><h3>${t}</h3>${body}</section>`;
const SORT=[['name','Name'],['serie','Serie'],['t30','Tage (30)'],['karten','Karten'],['lek','Lektionen'],['quote','Fragen richtig'],['note','Ø Note'],['spiele','Spiele'],['ki','KI (30 T.)'],['posts','Beiträge'],['last','Zuletzt']];
function dashStart(){
  if(!S.kiStat&&!S.kiLoading){S.kiLoading=true;api.rpc('ki_statistik',{}).then(r=>{S.kiStat=r||{tage:{},personen:{},gesamt:0};S.kiLoading=false;if(/^#\/dashboard\/?(start)?$/.test(location.hash))route()}).catch(()=>{S.kiStat={tage:{},personen:{},gesamt:null};S.kiLoading=false})}
  const P=statPersonen(),mem=P.length,t0=ymd(today()),pend=S.profiles.filter(p=>!p.approved).length;
  const act=n=>P.filter(m=>[...m.tage].some(t=>t>=dayK(n-1))).length;
  const days=[...Array(30)].map((_,i)=>dayK(29-i)),aktiv=days.map(d=>P.filter(m=>m.tage.has(d)).length);
  const kiT=(S.kiStat&&S.kiStat.tage)||{},kiV=days.map(d=>+kiT[d]||0),ki30=kiV.reduce((a,b)=>a+b,0);
  const fv=days.map(d=>S.posts.filter(x=>String(x.created_at).slice(0,10)===d).length+S.comments.filter(x=>String(x.created_at).slice(0,10)===d).length);
  const wd=[0,0,0,0,0,0,0];P.forEach(m=>m.tage.forEach(t=>{wd[(pd(t).getDay()+6)%7]++}));
  const sumK=P.reduce((a,m)=>a+m.karten,0),sumL=P.reduce((a,m)=>a+m.lek,0),sumFr=P.reduce((a,m)=>a+m.fr,0),sumOk=P.reduce((a,m)=>a+m.frOk,0),allSims=P.flatMap(m=>m.sims),sumSp=P.reduce((a,m)=>a+m.spiele,0),lt=P.reduce((a,m)=>a+m.tage.size,0);
  const kurz=d=>{const x=pd(d);return x.getDate()+'.'+(x.getMonth()+1)+'.'};
  const tiles=`<div class="kpis">
    ${kpi(mem,'Mitglieder',pend?`<em>${pend} warten</em>`:'alle freigeschaltet',pend>0,'#/dashboard/konten')}
    ${kpi(act(1),'Heute aktiv',pct(act(1),mem)+' % der Klasse')}
    ${kpi(act(7),'Aktiv in 7 Tagen',pct(act(7),mem)+' % der Klasse')}
    ${kpi(fmtN(lt),'Lerntage gesamt',mem?'Ø '+Math.round(lt/mem*10)/10+' pro Person':'')}
    ${kpi(fmtN(sumK),'Karten gelernt',mem?'Ø '+Math.round(sumK/mem)+' pro Person':'')}
    ${kpi(fmtN(sumL),'Lektionen fertig')}
    ${kpi(sumFr?pct(sumOk,sumFr)+' %':'–','Fragen richtig',fmtN(sumFr)+' beantwortet')}
    ${kpi(allSims.length?(Math.round(allSims.reduce((a,b)=>a+b,0)/allSims.length*10)/10).toLocaleString('de-AT'):'–','Ø Note Simulation',allSims.length+' Simulationen')}
    ${kpi(fmtN(sumSp),'Spiele gespielt')}
    ${kpi(S.kiStat?fmtN(ki30):'…','KI-Fragen (30 Tage)',S.kiStat&&S.kiStat.gesamt!=null?fmtN(S.kiStat.gesamt)+' insgesamt':'')}
    ${kpi(S.posts.length,'Forum-Beiträge',S.comments.filter(c=>!c.ki).length+' Kommentare')}
    ${kpi(S.tests.filter(t=>String(t.date)>=t0).length,'Anstehende Tests',S.tests.length+' insgesamt','', '#/dashboard/tests')}</div>`;
  // Tests: Fortschritt der Klasse
  const up=S.tests.filter(t=>String(t.date)>=t0).sort(byDate).slice(0,8);
  const testsH=up.length?`<div class="strows">${up.map(t=>{const F=S.fort.filter(f=>f.test_id===t.id&&S.profiles.some(p=>p.id===f.user_id&&p.approved)),avg=F.length?Math.round(F.reduce((a,f)=>a+(+f.prozent||0),0)/mem):0,st=F.filter(f=>+f.prozent>0).length,fe=F.filter(f=>+f.prozent>=80).length,n=daysTo(t.date);
    return `<a class="strow" href="${editHref(t.id)}" style="--c:${col(t.subject)}"><span class="stn"><b>${esc(t.title)}</b><small>${esc(t.subject)} · ${n===0?'heute':n===1?'morgen':'in '+n+' Tagen'}<span class="sti"> · ${inhSum(t.id).join(' · ')||'noch kein Inhalt'}</span></small></span><span class="stbar"><i style="width:${avg}%"></i></span><span class="stv"><b>${avg} %</b><small>${st}/${mem} begonnen · ${fe} fast fertig</small></span></a>`}).join('')}</div>`:'<p class="empty">Kein anstehender Test.</p>';
  // Schwerste Fragen und Karten
  const fq={},kq={};S.lern.forEach(r=>{const d=mergeLs(r.daten);for(const id in d.fragen){const o=fq[id]||(fq[id]={n:0,f:0});o.n++;if(!d.fragen[id].ok)o.f++}for(const id in d.karten){const o=kq[id]||(kq[id]={n:0,f:0});o.n++;if(!(d.karten[id].box>=1))o.f++}});
  const allQ={};S.tests.forEach(t=>fragenOf(t.id).forEach(q=>allQ[q.id]=q));
  const hardQ=Object.entries(fq).filter(([id,o])=>o.n>=2&&o.f&&allQ[id]).map(([id,o])=>[allQ[id],o]).sort((a,b)=>b[1].f/b[1].n-a[1].f/a[1].n||b[1].n-a[1].n).slice(0,8);
  const hardK=Object.entries(kq).filter(([id,o])=>o.n>=2&&o.f).map(([id,o])=>[S.inhalte.find(x=>x.id===id),o]).filter(x=>x[0]).sort((a,b)=>b[1].f/b[1].n-a[1].f/a[1].n||b[1].n-a[1].n).slice(0,8);
  const hl=(rows,txt)=>rows.length?`<ol class="hlist">${rows.map(([x,o])=>`<li><span>${fx(txt(x))}</span><b class="${o.f/o.n>=.6?'bad':''}">${pct(o.f,o.n)} %</b><small>${o.f} von ${o.n}</small></li>`).join('')}</ol>`:'<p class="empty">Noch zu wenig Antworten.</p>';
  // Spiele
  const gs={};S.lern.forEach(r=>{const d=mergeLs(r.daten);for(const id in d.spiele){const g=d.spiele[id],o=gs[id]||(gs[id]={n:0,p:0,best:0,tid:r.test_id});o.n+=+g.n||0;o.p++;o.best=Math.max(o.best,+g.best||0)}});
  const gname=(id,tid)=>{const g=spOf(tid).find(x=>x.id===id);const t=S.tests.find(x=>x.id===tid);return (g?g.titel||SPIELE[D(g).art]:'Spiel')+(t?' · '+t.subject:'')};
  const gl=Object.entries(gs).sort((a,b)=>b[1].n-a[1].n).slice(0,8);
  const gamesH=gl.length?`<ol class="hlist">${gl.map(([id,o])=>`<li><span>${esc(gname(id,o.tid))}</span><b>${o.n}×</b><small>${o.p} Pers. · Rekord ${o.best}</small></li>`).join('')}</ol>`:'<p class="empty">Noch nichts gespielt.</p>';
  // Forum
  const sc=x=>S.votes.filter(v=>v.post_id===x.id).reduce((a,v)=>a+(+v.value||0),0);
  const topP=S.posts.slice().sort((a,b)=>sc(b)-sc(a)).slice(0,5),offen=S.posts.filter(x=>!S.comments.some(c=>c.post_id===x.id));
  const forumH=`<div class="mini3"><div><b>${S.posts.length}</b><span>Beiträge</span></div><div><b>${S.comments.filter(c=>!c.ki).length}</b><span>Kommentare</span></div><div><b>${S.comments.filter(c=>c.ki).length}</b><span>KI-Antworten</span></div><div><b>${S.votes.length}</b><span>Stimmen</span></div><div class="${offen.length?'hot':''}"><b>${offen.length}</b><span>ohne Antwort</span></div></div>
    ${topP.length?`<ol class="hlist">${topP.map(x=>`<li><a href="#/post/${encodeURIComponent(x.id)}">${esc(x.title||'')}</a><b>${sc(x)>0?'+':''}${sc(x)}</b><small>${esc(uname(x.author_id))}</small></li>`).join('')}</ol>`:''}`;
  // Inhalte
  const I=k=>S.inhalte.filter(x=>x.typ===k).length;
  const inhH=`<div class="mini3">${[['Tests',S.tests.length],['Themen',S.themen.length],['Lektionen',I('lektion')],['Karten',I('karte')],['Fragen',I('frage')],['Spiele',I('spiel')],['Material',S.materials.length],['Quiz',S.quizzes.length]].map(([l,n])=>`<div><b>${fmtN(n)}</b><span>${l}</span></div>`).join('')}</div>`;
  // Personen-Tabelle
  const sk=S.dsort||'t30',dir=S.ddir||-1,val=(m,k)=>k==='name'?nameOf(m.p).toLowerCase():k==='last'?m.lastDay:m[k]==null?-1:m[k];
  const rows=P.slice().sort((a,b)=>{const x=val(a,sk),y=val(b,sk);return (x>y?1:x<y?-1:0)*dir});
  const ago2=d=>{if(!d)return 'nie';const n=-daysTo(d);return n<=0?'heute':n===1?'gestern':'vor '+n+' T.'};
  const tab=`<div class="ptab"><table><thead><tr>${SORT.map(([k,l])=>`<th><button type="button" data-act="dsort" data-k="${k}"${sk===k?` class="on" aria-sort="${dir>0?'ascending':'descending'}"`:''}>${l}${sk===k?(dir>0?' ↑':' ↓'):''}</button></th>`).join('')}</tr></thead><tbody>${rows.map(m=>`<tr class="${m.lastDay&&m.lastDay>=dayK(6)?'':'idle'}"><th scope="row"><span class="sav sm">${esc(nameOf(m.p).slice(0,1).toUpperCase())}</span>${esc(nameOf(m.p))}${m.p.role==='admin'?' <em>Admin</em>':''}</th><td>${m.serie?`<b class="fl">${m.serie}</b>`:'0'}</td><td>${m.t30}</td><td>${m.karten}</td><td>${m.lek}</td><td>${m.quote==null?'–':m.quote+' %'}</td><td>${m.note==null?'–':String(m.note).replace('.',',')}</td><td>${m.spiele}</td><td>${m.ki}</td><td>${m.posts+m.kom}</td><td>${ago2(m.lastDay)}</td></tr>`).join('')}</tbody></table></div>`;
  const weg=P.filter(m=>!m.lastDay||m.lastDay<dayK(6));
  const best=P.slice().sort((a,b)=>b.t7-a.t7||b.karten-a.karten).filter(m=>m.t7).slice(0,3);
  return `${tiles}
  <div class="sgrid">
    ${sbox('Aktive Personen pro Tag <small>letzte 30 Tage</small>',barChart(aktiv,days,{every:5,short:kurz,aria:'Aktive Personen pro Tag'}),'wide')}
    ${sbox('Diese Woche vorne',best.length?`<ol class="podium">${best.map((m,i)=>`<li><span class="pl">${i+1}</span><span class="sav">${esc(nameOf(m.p).slice(0,1).toUpperCase())}</span><span><b>${esc(nameOf(m.p))}</b><small>${m.t7} von 7 Tagen · ${m.karten} Karten</small></span></li>`).join('')}</ol>`:'<p class="empty">Diese Woche hat noch niemand gelernt.</p>')}
    ${sbox('Tests: Stand der Klasse',testsH,'wide')}
    ${sbox(`Länger nicht gelernt <small>${weg.length} von ${mem}</small>`,weg.length?`<div class="chipsw">${weg.map(m=>`<span class="pchip">${esc(nameOf(m.p))}<small>${ago2(m.lastDay)}</small></span>`).join('')}</div>`:'<p class="empty">Alle waren in den letzten 7 Tagen aktiv.</p>')}
    ${sbox('KI-Fragen pro Tag <small>letzte 30 Tage</small>',S.kiStat?barChart(kiV,days,{every:5,short:kurz,c:'#8f8ce6',aria:'KI-Fragen pro Tag'}):'<p class="empty">Lädt …</p>')}
    ${sbox('Forum-Aktivität pro Tag <small>Beiträge und Kommentare</small>',barChart(fv,days,{every:5,short:kurz,c:'#6cc1cf',aria:'Forum pro Tag'}))}
    ${sbox('Lieblings-Wochentage <small>Lerntage aller</small>',barChart(wd,['Mo','Di','Mi','Do','Fr','Sa','So'],{zahl:1,c:'#7fb069',aria:'Lerntage nach Wochentag'}))}
    ${sbox('Am häufigsten falsch: Fragen',hl(hardQ,q=>q.text))}
    ${sbox('Am häufigsten nicht gewusst: Karten',hl(hardK,k=>k.text))}
    ${sbox('Beliebteste Spiele',gamesH)}
    ${sbox('Forum',forumH)}
    ${sbox('Inhalte auf der Seite',inhH,'wide')}
    ${sbox(`Alle Personen <small>zum Sortieren auf eine Spalte tippen</small>`,tab,'full')}
  </div>`;
}
function viewDash(v,tab,arg){
  const adm=isAdmin(),pend=adm?S.profiles.filter(p=>!p.approved).length:0;
  if(!adm&&tab!=='test')tab='tests';
  if(adm&&!tab)tab='start';
  const tabs=[['start','Übersicht','<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],['tests','Tests','<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],['konten','Konten','<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>'],['klasse','Klasse','<path d="M12 3 3 8l9 5 9-5zM6 10v5c0 2 3 4 6 4s6-2 6-4v-5"/>']];
  const cur=tab==='test'?'tests':tab;
  const body=tab==='start'?dashStart():tab==='test'?dashTest(arg):tab==='konten'?dashKonten():tab==='klasse'?dashKlasse():dashTests();
  const t0=ymd(today()),nUp=S.tests.filter(t=>String(t.date)>=t0).length,nMem=S.profiles.filter(p=>p.approved).length;
  const stats=false?`<div class="dstats"><a href="#/dashboard/tests"><b>${nUp}</b><span>Tests</span></a><a href="#/dashboard/konten"${pend?' class="hot"':''}><b>${pend}</b><span>Wartend</span></a><a href="#/dashboard/konten"><b>${nMem}</b><span>Mitglieder</span></a><a href="#/forum"><b>${S.posts.length}</b><span>Beiträge</span></a></div>`:'';
  v.innerHTML=`<section class="band"><div class="wrap"><div class="sh dsh"><div><h2>${adm?'Dashboard':'Hochladen'}</h2>${adm?`<p class="dsub">${tab==='start'?'Alles auf einen Blick, Stand '+new Date().toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'})+' Uhr':tab==='konten'?'Konten freischalten und Rollen vergeben':tab==='klasse'?'Klassen-Einstellungen und WebUntis':'Tests anlegen und Inhalte verwalten'}</p>`:''}</div></div>${stats}
  ${adm?`<nav class="tabs" aria-label="Dashboard-Bereiche">${tabs.map(([k,l,ic])=>`<a href="#/dashboard/${k}"${cur===k?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span>${k==='konten'&&pend?`<span class="badge">${pend}</span>`:''}</a>`).join('')}</nav>`:''}${body}</div></section>`;
}
function testForm(t){
  return `<form id="fTest" class="card g1" autocomplete="off" data-id="${t?esc(t.id):''}"><h3>${t?'Test ändern':'Neuer Test'}</h3>
  <div class="g2"><label class="fld" for="tSubj">Fach<select id="tSubj">${subjOpts(t?t.subject:'Mathe')}</select></label><label class="fld" for="tKind">Art<select id="tKind">${kindOpts(t?t.kind:'Klassenarbeit')}</select></label></div>
  <label class="fld" for="tDate">Datum<input id="tDate" type="date" required value="${t?esc(String(t.date).slice(0,10)):''}"></label>
  <label class="fld" for="tTitle">Thema<input id="tTitle" type="text" maxlength="100" required value="${t?esc(t.title):''}" placeholder="z. B. Quadratische Funktionen"></label>
  <label class="fld" for="tTopics">Was drankommt <span class="hint">eine Zeile pro Punkt</span><textarea id="tTopics" rows="4">${t?esc((t.topics||[]).join('\n')):''}</textarea></label>
  <div class="row" style="margin-top:0"><button class="btn pri">${t?'Änderungen speichern':'Test anlegen'}</button></div></form>`;
}
const TRASH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
function inhSum(id){const I=S.inhalte.filter(x=>x.test_id===id),n=k=>I.filter(x=>x.typ===k).length,o=[];
  [['lektion','Lektionen','Lektion'],['karte','Karten','Karte'],['frage','Fragen','Frage'],['spiel','Spiele','Spiel']].forEach(([k,pl,sg])=>{const c=n(k);if(c)o.push(c+' '+(c===1?sg:pl))});return o}
function dashTests(){
  const t0=ymd(today()),all=S.tests.slice().sort(byDate),up=all.filter(t=>String(t.date)>=t0),past=all.filter(t=>String(t.date)<t0).reverse();
  const li=t=>{const sum=inhSum(t.id).concat(matSummary(t.id)),d=pd(t.date),n=daysTo(t.date);
    return `<li class="drow"><div class="ddate"><b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span></div><div class="info"><b><a href="${editHref(t.id)}">${esc(t.title)}</a></b><span><em style="color:${col(t.subject)}">${esc(t.subject)}</em> · ${esc(t.kind)} · ${n>=0?leftTxt(n):'vorbei'}</span><span class="dcnt">${sum.length?esc(sum.join(' · ')):'noch kein Inhalt'}</span></div>
    <div class="acts"><a class="btn sm" href="${editHref(t.id)}">Bearbeiten</a>${mine(t)?`<button class="ibtn del" type="button" data-act="del" data-t="tests" data-id="${esc(t.id)}" aria-label="${esc(t.title)} löschen" title="Löschen">${TRASH}</button>`:''}</div></li>`};
  return `<div class="dtests"><details class="newt"${S.tests.length?'':' open'}><summary class="btn pri">+ Neuer Test</summary>${testForm(null)}</details>
  <h3>Anstehende Tests (${up.length})</h3><ul class="alist dlist">${up.length?up.map(li).join(''):'<li class="empty">Noch kein anstehender Test.</li>'}</ul>
  ${past.length?`<details class="dpast"><summary>Vergangene Tests (${past.length})</summary><ul class="alist dlist">${past.map(li).join('')}</ul></details>`:''}</div>`;
}
function dashTest(id){
  const t=S.tests.find(x=>x.id===id);
  if(!t)return '<p class="empty">Diesen Test gibt es nicht mehr. <a href="#/dashboard/tests">Zur Übersicht</a></p>';
  const mats=matsOf(id),qs=quizzesOf(id),k=S.matKind;
  const fields=k==='video'?`
      <label class="fld" for="mTitle">Titel<input id="mTitle" type="text" maxlength="120" required></label>
      <label class="fld" for="mFile">Video hochladen <span class="hint">MP4 oder WebM, höchstens 50 MB</span><input id="mFile" type="file" accept="video/mp4,video/webm"></label>
      <label class="fld" for="mUrl">oder Link <span class="hint">z. B. YouTube</span><input id="mUrl" type="url" placeholder="https://www.youtube.com/watch?v=…"></label>`
    :k==='bild'?`
      <label class="fld" for="mTitle">Titel <span class="hint">optional</span><input id="mTitle" type="text" maxlength="120"></label>
      <label class="fld" for="mFile">Bild hochladen <span class="hint">JPG, PNG, WebP oder GIF, höchstens 50 MB</span><input id="mFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required></label>`
    :k==='html'?`
      <label class="fld" for="mTitle">Titel<input id="mTitle" type="text" maxlength="120" placeholder="z. B. Quiz ${esc(t.title)}"></label>
      <label class="fld" for="mFile">HTML-Datei hochladen <span class="hint">.html, höchstens 500 KB</span><input id="mFile" type="file" accept=".html,.htm,text/html"></label>
      <label class="fld" for="mBody">oder HTML-Code einfügen<textarea id="mBody" rows="7" maxlength="${MAX_HTML}" spellcheck="false" placeholder="<!DOCTYPE html>…"></textarea></label>
      `
    :`
      <label class="fld" for="mTitle">Titel<input id="mTitle" type="text" maxlength="120" required></label>
      <label class="fld" for="mBody">Notizen schreiben <span class="hint">Leerzeile = neuer Absatz.</span><textarea id="mBody" rows="8" maxlength="20000"></textarea></label>
      <label class="fld" for="mFile">oder PDF hochladen <span class="hint">max. 50 MB</span><input id="mFile" type="file" accept="application/pdf,.pdf"></label>`;
  const mdesc=m=>m.kind==='text'?String(m.body||'').slice(0,70)+(String(m.body||'').length>70?' …':''):m.kind==='bild'?'Bild':m.kind==='pdf'?'PDF-Datei':m.kind==='html'?`HTML · ${Math.max(1,Math.round(String(m.body||'').length/1024))} KB`:m.storage_path?'Hochgeladenes Video':ytId(m.url||'')?'YouTube':host(m.url||'')||'Link';
  const KL={video:'Video',bild:'Bild',text:'Notizen',pdf:'PDF',html:'HTML-Quiz'};
  const by=x=>x.created_by&&x.created_by!==S.me.id?` · von ${esc(uname(x.created_by))}`:'';
  return `<div class="dhead"><a class="back" href="#/dashboard/tests">← Alle Tests</a><div><p class="subj">${dotOf(t.subject)}${esc(t.subject)} · ${esc(t.kind)} · ${shortDate(t.date)}</p><h3 class="dt">${esc(t.title)}</h3></div><a class="btn sm" href="${testHref(id)}">Ansehen</a></div>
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
      ${isAdmin()?'':''}</form></details>
    <details class="card"><summary>Lerninhalte importieren (Themen, Lektionen, Karten, Fragen)</summary>
    <form id="fLern" class="g1" autocomplete="off" data-test="${esc(id)}">
      <label class="fld" for="lJson">JSON <span class="hint">Format: tests/CLAUDE.md</span><textarea id="lJson" rows="12" spellcheck="false" required placeholder='{"themen":[…],"inhalte":[…]}'></textarea></label>
      <div class="row" style="margin-top:0"><button class="btn pri">Importieren</button><button class="btn" type="button" data-act="lernvorlage" data-test="${esc(id)}">Vorlage einfügen</button></div></form></details>
    <form id="fShorts" class="card g1" autocomplete="off" data-test="${esc(id)}"><h3>Shorties-Videos</h3>
      <p class="hint">Kurze Hochkant-Videos zum Hochwischen. Mehrere auf einmal auswählen. Die Reihenfolge richtet sich nach dem Dateinamen (1, 2, 3 …).</p>
      <label class="fld" for="shFiles">Videos <span class="hint">MP4, MOV oder WebM, je höchstens 50 MB</span><input id="shFiles" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.mov,.m4v,.webm" multiple required></label>
      <div class="row" style="margin-top:0"><button class="btn pri" id="shUpBtn">Hochladen</button></div>
      <p class="hint" id="shUpInfo" aria-live="polite"></p></form>
  </div><div>
    ${lernListe(id)}
    <h3>Shorties-Videos (${shortsOf(id).length})</h3><ul class="alist" style="margin-top:12px">${shortsOf(id).length?shortsOf(id).map(m=>`<li><div class="info"><b><span class="tag">Short</span>${esc(m.title||'(ohne Titel)')}</b><span>Video${by(m)}</span></div>${mine(m)?`<div class="acts"><button class="btn sm del" type="button" data-act="del" data-t="materials" data-id="${esc(m.id)}">Löschen</button></div>`:''}</li>`).join(''):'<li class="empty">Noch keine Videos.</li>'}</ul>
    <div style="height:26px"></div>
    <h3>Lernmaterial (${mats.length})</h3><ul class="alist" style="margin-top:12px">${mats.length?mats.map(m=>`<li><div class="info"><b><span class="tag">${KL[m.kind]||esc(m.kind)}</span>${esc(m.title||'(ohne Titel)')}</b><span>${esc(mdesc(m))}${by(m)}</span></div>${mine(m)?`<div class="acts"><button class="btn sm del" type="button" data-act="del" data-t="materials" data-id="${esc(m.id)}">Löschen</button></div>`:''}</li>`).join(''):'<li class="empty">Noch kein Material.</li>'}</ul>
    <h3 style="margin-top:26px">Fragen-Quiz (${qs.length})</h3><ul class="alist" style="margin-top:12px">${qs.length?qs.map(q=>`<li><div class="info"><b>${esc(q.title)}</b><span>${validQs(q).length} Fragen${by(q)}</span></div>${mine(q)?`<div class="acts"><button class="btn sm" type="button" data-act="eq" data-id="${esc(q.id)}">Ändern</button><button class="btn sm del" type="button" data-act="del" data-t="quizzes" data-id="${esc(q.id)}">Löschen</button></div>`:''}</li>`).join(''):'<li class="empty">Noch kein Fragen-Quiz.</li>'}</ul>
    ${isAdmin()?`<h3 style="margin-top:26px">Lernfortschritt der Klasse</h3><ul class="alist clist" style="margin-top:12px">${klasseHtml(id)}</ul>`:''}
    ${mine(t)?`<details style="margin-top:26px"><summary>Datum, Thema oder Fach ändern</summary>${testForm(t)}</details>`:''}
  </div></div>`;
}
function klasseHtml(id){
  if(!progOf(id).total)return '<li class="empty">Noch nichts da.</li>';
  const rows=S.profiles.filter(p=>p.approved).map(p=>({p,pr:progOf(id,p.id)})).sort((a,b)=>b.pr.pct-a.pr.pct||nameOf(a.p).localeCompare(nameOf(b.p)));
  return rows.map(({p,pr})=>`<li><div class="info"><b>${esc(nameOf(p))}</b><span>${pr.done} von ${pr.total} erledigt</span></div><span class="pct">${pmini(pr)}${pr.pct} %</span></li>`).join('');
}
function dashKonten(){
  const pend=S.profiles.filter(p=>!p.approved).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  const mem=S.profiles.filter(p=>p.approved).sort((a,b)=>(b.role==='admin')-(a.role==='admin')||nameOf(a).localeCompare(nameOf(b)));
  const login=p=>nameOf(p)!==p.username?`@${esc(p.username)} · `:'';
  const renForm=p=>{const id=esc(p.id);return `<form class="rform" data-id="${id}" autocomplete="off"><label class="sr" for="rn-${id}">Neuer Name für ${esc(p.username)}</label><input id="rn-${id}" type="text" maxlength="40" value="${esc(p.display_name||'')}" placeholder="${esc(p.username)}"><button class="btn sm pri">Speichern</button><button class="btn sm" type="button" data-act="rename" data-id="">Abbrechen</button></form>`};
  const rk=p=>p.role==='admin'?'admin':p.can_upload?'upl':'mit';
  const head=p=>`<div class="kinfo"><span class="avi">${esc(nameOf(p).slice(0,1).toUpperCase())}</span><span><b>${esc(nameOf(p))}${p.id===S.me.id?' <small class="you">du</small>':''}</b><small>${login(p)}${p.approved?'dabei seit '+dayOf(p.created_at):'registriert '+ago(p.created_at)}</small></span></div>`;
  const row=p=>{const self=p.id===S.me.id,id=esc(p.id);
    if(S.renaming===p.id)return `<li class="krow">${head(p)}${renForm(p)}</li>`;
    return `<li class="krow">${head(p)}<div class="kact">
      <div class="seg rseg" role="group" aria-label="Rolle von ${esc(nameOf(p))}">${[['mit','Mitglied'],['upl','Uploader'],['admin','Admin']].map(([k,l])=>`<button type="button" data-act="setrole" data-id="${id}" data-v="${k}" aria-pressed="${rk(p)===k}"${self?' disabled':''}>${l}</button>`).join('')}</div>
      <button class="lnk" type="button" data-act="rename" data-id="${id}">Umbenennen</button>${self?'':`<button class="lnk del" type="button" data-act="block" data-id="${id}">Sperren</button>`}</div></li>`};
  return `<div class="kgrid">
  ${pend.length?`<div><h3>Warten auf Freischaltung (${pend.length})</h3><ul class="klist">${pend.map(p=>S.renaming===p.id?`<li class="krow">${head(p)}${renForm(p)}</li>`:`<li class="krow">${head(p)}<div class="kact"><button class="btn sm pri" type="button" data-act="approve" data-id="${esc(p.id)}">Freischalten</button><button class="lnk" type="button" data-act="rename" data-id="${esc(p.id)}">Umbenennen</button><button class="lnk del" type="button" data-act="del" data-t="profiles" data-id="${esc(p.id)}">Ablehnen</button></div></li>`).join('')}</ul></div>`:''}
  <div><h3>Mitglieder (${mem.length})</h3><ul class="klist">${mem.map(row).join('')}</ul></div>
  ${pend.length?'':''}</div>`;
}
function untisCard(){
  const u=S.untis;
  return `<form id="fUntis" class="card g1" autocomplete="off"><h3>WebUntis</h3>
    ${u?`<p class="hint">${u.letzter?`Zuletzt: ${esc(ago(u.letzter))} · ${esc(u.ergebnis||'')}`:'Noch nicht abgerufen.'}</p>`:'<p class="hint">Trägt Tests, Schularbeiten und Hausaufgaben automatisch ein (alle 3 Stunden).</p>'}
    <label class="fld" for="uServer">Server<input id="uServer" type="text" maxlength="80" value="${esc(u?u.server:'')}" placeholder="schule.webuntis.com" required></label>
    <div class="g2"><label class="fld" for="uSchule">Schule<input id="uSchule" type="text" maxlength="80" value="${esc(u?u.schule:'')}" required></label>
    <label class="fld" for="uUser">Benutzer<input id="uUser" type="text" maxlength="80" value="${esc(u?u.benutzer:'')}" required></label></div>
    <label class="fld" for="uKey">Schlüssel <span class="hint">Untis: Profil → Freigaben → Anzeigen</span><input id="uKey" type="password" maxlength="64" autocomplete="off" placeholder="${u?'gespeichert (leer lassen)':''}"${u?'':' required'}></label>
    <div class="row" style="margin-top:0"><button class="btn pri">Speichern</button>${u?`<button class="btn" type="button" data-act="untisjetzt">Jetzt abrufen</button><button class="btn ghost del" type="button" data-act="untisweg">Trennen</button>`:''}</div></form>`;
}
async function untisJetzt(b){if(b)b.disabled=true;try{const r=await api.untis();toast(r.ergebnis||'Fertig.');await reload()}catch(e){toast(errText(e));await reload()}finally{if(b&&b.isConnected)b.disabled=false}}
function dashKlasse(){
  const n={k:S.profiles.filter(p=>p.approved).length,t:S.tests.length,m:S.materials.length,q:S.quizzes.length,p:S.posts.length};
  return `<div class="adm-grid"><form id="fKlasse" class="card g1" autocomplete="off"><h3>Klasse und Startseite</h3>
    <label class="fld" for="kName">Name der Klasse <input id="kName" type="text" maxlength="40" value="${esc(S.settings.klasse||'')}" placeholder="z. B. Klasse 9b"></label>
    <label class="fld" for="kSub">Text unter der Überschrift<input id="kSub" type="text" maxlength="160" value="${esc(S.settings.untertitel||'')}" placeholder="Klick auf einen Test: Dort warten Videos, Bilder, Notizen und Quiz zum Üben."></label>
    <label class="fld" for="kNote">Mitteilung an die Klasse<textarea id="kNote" rows="3" maxlength="400" placeholder="z. B. Am Freitag fällt Mathe aus.">${esc(S.settings.hinweis||'')}</textarea></label>
    <div class="row" style="margin-top:0"><button class="btn pri">Speichern</button></div></form>
  ${untisCard()}
  <div class="card"><h3>Speicher</h3><p>${n.t} Tests, ${n.m} Lernmaterialien, ${n.q} Quiz.</p>
    <p class="hint">1 GB, max. 50 MB pro Datei</p></div></div>`;
}
const parseQ=txt=>String(txt).split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length).map(L=>{
  const q={q:'',a:[],c:-1,x:''};
  for(const l of L){if(l[0]==='+'){q.c=q.a.length;q.a.push(l.slice(1).trim())}else if(l[0]==='-'){q.a.push(l.slice(1).trim())}else if(l[0]==='>'){q.x+=(q.x?' ':'')+l.slice(1).trim()}else q.q+=(q.q?' ':'')+l}
  return q}).filter(q=>q.q&&q.a.length>1&&q.c>=0);
const serQ=qs=>validQs({questions:qs}).map(q=>[q.q,...q.a.map((t,i)=>(i===q.c?'+ ':'- ')+t),...(q.x?['> '+q.x]:[])].join('\n')).join('\n\n');

/* Lerninhalte: Import aus JSON und Liste im Dashboard */
const ID_RE=/^[a-z0-9][a-z0-9_.-]{0,119}$/;
const TYPEN=['lektion','aussage','frage','karte','video','spiel','blatt'];
function lernRows(j,tid){
  if(!j||typeof j!=='object'||Array.isArray(j))return {err:'Erwartet wird {"themen":[…],"inhalte":[…]}.'};
  const th=Array.isArray(j.themen)?j.themen:[],ih=Array.isArray(j.inhalte)?j.inhalte:[],themen=[],inhalte=[],known=new Set(S.themen.filter(x=>x.test_id===tid).map(x=>x.id)),seen=new Set();
  for(const [i,x] of th.entries()){
    const id=String(x&&x.id||'');if(!ID_RE.test(id)||id.length>80)return {err:`Thema ${i+1}: ungültige id.`};
    if(!String(x.titel||'').trim())return {err:`Thema ${id}: titel fehlt.`};
    const o=S.themen.find(y=>y.id===id);if(o&&o.test_id!==tid)return {err:`Die id ${id} gehört schon zu einem anderen Test.`};
    themen.push({id,test_id:tid,titel:String(x.titel).trim().slice(0,120),farbe:/^#[0-9a-f]{6}$/i.test(x.farbe||'')?x.farbe:null,reihenfolge:Number.isFinite(+x.reihenfolge)?+x.reihenfolge:i});known.add(id);
  }
  for(const [i,x] of ih.entries()){
    const id=String(x&&x.id||''),typ=String(x&&x.typ||'');
    if(!ID_RE.test(id))return {err:`Inhalt ${i+1}: ungültige id (a bis z, 0 bis 9, Punkt, Minus, Unterstrich).`};
    if(seen.has(id))return {err:`Die id ${id} kommt doppelt vor.`};seen.add(id);
    if(!TYPEN.includes(typ))return {err:`${id}: typ muss lektion, aussage, frage, karte, video, spiel oder blatt sein.`};
    const thema=x.thema?String(x.thema):'';if(thema&&!known.has(thema))return {err:`${id}: Das Thema ${thema} gibt es nicht.`};
    const o=S.inhalte.find(y=>y.id===id);if(o&&o.test_id!==tid)return {err:`Die id ${id} gehört schon zu einem anderen Test.`};
    const text=String(x.text||'').trim();if(!text)return {err:`${id}: text fehlt.`};
    const daten={};
    if(typ==='frage'){const a=Array.isArray(x.antworten)?x.antworten.map(String):[],c=Number(x.richtig);if(a.length<2||!Number.isInteger(c)||c<0||c>=a.length)return {err:`${id}: antworten (mindestens 2) und richtig (Zahl ab 0) prüfen.`};daten.antworten=a;daten.richtig=c;if(x.erklaerung)daten.erklaerung=String(x.erklaerung);if(x.lektion)daten.lektion=String(x.lektion)}
    if(typ==='karte'){if(!String(x.rueckseite||'').trim())return {err:`${id}: rueckseite fehlt.`};daten.rueckseite=String(x.rueckseite)}
    if((typ==='lektion'||typ==='video')&&x.video)daten.video=String(x.video);
    if(typ==='spiel'){const dd=x.daten&&typeof x.daten==='object'?x.daten:{};if(!SPIELE[dd.art])return {err:`${id}: daten.art muss ${Object.keys(SPIELE).join(', ')} sein.`};if(JSON.stringify(dd).length>19000)return {err:`${id}: Spiel ist zu groß.`};Object.assign(daten,dd)}
    const qx=x.quelle&&typeof x.quelle==='object'?x.quelle:{},q=String(qx.bezeichnung||'').trim()?{bezeichnung:String(qx.bezeichnung).trim().slice(0,200),stelle:String(qx.stelle||qx.seite||'').trim().slice(0,200),link:safeUrl(qx.link)||''}:null;
    const row={id,test_id:tid,thema_id:thema||null,typ,titel:String(x.titel||'').trim().slice(0,200),text:text.slice(0,20000),daten,quelle:q,auszug:x.auszug?String(x.auszug).slice(0,5000):null,herkunft:x.herkunft==='ki'?'ki':'material',reihenfolge:Number.isFinite(+x.reihenfolge)?+x.reihenfolge:i};
    const same=o&&JSON.stringify([o.titel,o.text,o.daten,o.quelle,o.auszug||null])===JSON.stringify([row.titel,row.text,row.daten,row.quelle,row.auszug]);
    const v=Number.isInteger(x.version)&&x.version>0?x.version:0;row.version=Math.max(o?(same?o.version:(o.version||1)+1):1,v);
    inhalte.push(row);
  }
  if(!themen.length&&!inhalte.length)return {err:'Keine Themen und keine Inhalte gefunden.'};
  return {themen,inhalte};
}
const LERN_VORLAGE=tid=>JSON.stringify({themen:[{id:'thema-1',titel:'Erstes Thema'}],inhalte:[
  {id:'thema-1.l1',typ:'lektion',thema:'thema-1',titel:'Worum es geht',text:'Erster Absatz.\n\nZweiter Absatz.',video:'',quelle:{bezeichnung:'Heft',stelle:'S. 12'},auszug:'Originaltext aus dem Heft',herkunft:'material',version:1},
  {id:'thema-1.f1',typ:'frage',thema:'thema-1',lektion:'thema-1.l1',text:'Frage?',antworten:['richtig','falsch','falsch'],richtig:0,erklaerung:'Warum.',quelle:{bezeichnung:'Heft',stelle:'S. 12'},herkunft:'material',version:1},
  {id:'thema-1.k1',typ:'karte',thema:'thema-1',text:'Vorderseite',rueckseite:'Rückseite',quelle:{bezeichnung:'Heft',stelle:'S. 13'},herkunft:'material',version:1}]},null,2);
function lernListe(id){
  const ths=themenOf(id),ih=inhOf(id),TL={lektion:'Lektion',aussage:'Aussage',frage:'Frage',karte:'Karte',video:'Video',spiel:'Spiel'};
  const ohne=ih.filter(x=>!x.quelle||!x.quelle.bezeichnung).length;
  return `<h3>Themen (${ths.length})</h3><ul class="alist" style="margin-top:12px">${ths.length?ths.map(th=>`<li><div class="info"><b><i class="dot" style="background:${thCol(th.id)}"></i> ${esc(th.titel)}</b><span>${inhOf(id,'',th.id).length} Inhalte · id ${esc(th.id)}</span></div>${mine(th)?`<div class="acts"><button class="btn sm del" type="button" data-act="del" data-t="themen" data-id="${esc(th.id)}">Löschen</button></div>`:''}</li>`).join(''):'<li class="empty">Noch keine Themen. Links per JSON importieren.</li>'}</ul>
  ${ih.length?`<details style="margin-top:20px"><summary>Lerninhalte (${ih.length})${ohne?` · ${ohne} ohne Quelle`:''}</summary><ul class="alist" style="margin-top:12px">${ih.map(x=>`<li><div class="info"><b><span class="tag">${TL[x.typ]||esc(x.typ)}</span>${esc(x.titel||String(x.text).slice(0,60))}</b><span>${esc(x.id)} · v${esc(x.version||1)} · ${x.herkunft==='ki'?'KI':'Material'} · ${x.quelle&&x.quelle.bezeichnung?esc(x.quelle.bezeichnung+(x.quelle.stelle?', '+x.quelle.stelle:'')):'<b class="warn">quelle unbekannt</b>'}</span></div>${mine(x)?`<div class="acts"><button class="btn sm del" type="button" data-act="del" data-t="inhalte" data-id="${esc(x.id)}">Löschen</button></div>`:''}</li>`).join('')}</ul></details>`:''}`;
}

/* ---------- Laden ---------- */
async function loadAll(){
  const T=[['profiles'],['tests','date'],['materials'],['quizzes'],['quiz_results'],['posts'],['comments'],['votes'],['settings','key'],['progress'],['themen'],['inhalte'],['lernstand','updated_at'],['push_abos'],['fortschritt','updated_at'],['gelesen','updated_at'],['untis_status','id'],['ferien','von'],['shorty_reaktion'],['shorty_kommentare'],['notizen','updated_at']];
  const r=await Promise.all(T.map(([t,o])=>api.all(t,o).catch(e=>{console.warn('Laden fehlgeschlagen:',t,e);return []})));
  [S.profiles,S.tests,S.materials,S.quizzes,S.results,S.posts,S.comments,S.votes]=r;
  S.settings=Object.fromEntries((r[8]||[]).map(x=>[x.key,x.value]));
  S.progress=r[9]||[];S.themen=r[10]||[];S.inhalte=r[11]||[];S.lern=r[12]||[];S.abos=r[13]||[];S.fort=r[14]||[];S.gel=(r[15]||[]).find(x=>x.user_id===(S.me&&S.me.id))||{};S.untis=(r[16]||[])[0]||null;S.ferien=r[17]||[];S.shr=r[18]||[];S.shk=r[19]||[];S.notes=r[20]||[];await pushInit();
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
  if(!uid){S.me=null;S.loaded=false;renderAuth();hideBoot();return}
  showBoot();
  try{S.me=await api.me(uid)}catch(e){S.me=null;toast(errText(e))}
  if(startedFor!==uid)return;
  if(!S.me){renderNoProfile();hideBoot();return}
  if(!S.me.approved){renderPending();hideBoot();return}
  await loadAll().catch(e=>toast(errText(e)));
  if(startedFor!==uid)return;
  lastView='';route();hideBoot();
}
/* Ladescreen: liegt über der Seite, bleibt mindestens 2,5 Sekunden und blendet dann aus. */
const BOOT_T=Date.now();
function showBoot(){if(S.bootDone)return;if(!$('boot')){const d=document.createElement('div');d.innerHTML='<div class="boot" id="boot" role="status" aria-label="Lernplan lädt"><div class="bintro" aria-hidden="true"><div class="bsc bs1"><span class="brec"></span><b>REC</b></div><div class="bsc bs2"><svg viewBox="0 0 120 80"><rect x="18" y="6" width="84" height="56" rx="5" fill="none" stroke="#ec9238" stroke-width="5"/><path d="M4 68h112v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#ec9238"/><circle class="blap" cx="60" cy="34" r="16" fill="#ec9238"/></svg></div><div class="bsc bs3"><svg viewBox="0 0 120 100"><circle class="bplay" cx="52" cy="46" r="30" fill="none" stroke="#ec9238" stroke-width="4"/><path d="M44 32v28l23-14z" fill="#ec9238"/><path class="bcur" d="M80 74l14 14m-14-14h9m-9 0v9" fill="none" stroke="#ec9238" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div><div class="bfin"><svg class="blogo" viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="5" width="28" height="25" rx="7" fill="#ec9238"/><rect x="8.5" y="2" width="3.5" height="7" rx="1.75" fill="#0a0b12"/><rect x="20" y="2" width="3.5" height="7" rx="1.75" fill="#0a0b12"/><path class="bchk" d="M10 20.5l4.2 4.2L22.5 16" fill="none" stroke="#0a0b12" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Lernplan</b><span class="bbar"><i></i></span></div></div>';document.body.appendChild(d.firstChild);S.bootAt=Date.now()}}
function hideBoot(){S.bootDone=true;const b=$('boot');if(!b||b.dataset.out)return;b.dataset.out=1;setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),450)},Math.max(0,(S.bootAt||BOOT_T)+3700-Date.now()))}
setTimeout(hideBoot,9000);

/* ---------- Mitteilungen (Glocke) ----------
   Werden aus den geladenen Daten gebaut: neue Tests, neues Material, neue Forenbeiträge, Antworten an mich, Tests in den nächsten 3 Tagen.
   "Gelesen bis" liegt pro Konto in localStorage. */
const BELL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
const mitKey=()=>'lernplan-mitteilungen-'+S.me.id;
function mitSeen(){let v='';try{v=localStorage.getItem(mitKey())||''}catch(e){}const g=String((S.gel||{}).mitteilungen||'');if(g>v)v=g;
  if(!v){v=new Date(Date.now()-3*864e5).toISOString();try{localStorage.setItem(mitKey(),v)}catch(e){}}return v}
/* Gelesen-Stand im Konto speichern, damit andere Geräte und Browser ihn kennen */
function gelSave(k,at){if(!S.me)return;S.gel=Object.assign({},S.gel||{},{[k]:at});const row={user_id:S.me.id,mitteilungen:S.gel.mitteilungen||null,forum:S.gel.forum||null,updated_at:new Date().toISOString()};
  api.upsert('gelesen',row,'user_id').catch(()=>{})}
function mitteilungen(){
  const me=S.me.id,out=[],seen=mitSeen(),t0=ymd(today());
  S.tests.forEach(t=>{if(t.created_by!==me&&String(t.date)>=t0)out.push({at:t.created_at,ic:'test',t:`Neuer ${t.kind}: ${t.subject}`,b:`${t.title} · ${shortDate(t.date)}`,h:testHref(t.id)})});
  const mt={};S.materials.forEach(m=>{if(m.created_by===me||m.kind==='shorty')return;const k=m.test_id;if(!mt[k]||String(m.created_at)>String(mt[k].at))mt[k]={at:m.created_at,n:(mt[k]?mt[k].n:0)+1};else mt[k].n++});
  Object.entries(mt).forEach(([tid,x])=>{const t=S.tests.find(y=>y.id===tid);if(t)out.push({at:x.at,ic:'mat',t:`Neues Material: ${t.subject}`,b:t.title,h:testHref(tid)+'/themen'})});
  S.posts.forEach(p=>{if(p.author_id!==me)out.push({at:p.created_at,ic:'forum',t:`${uname(p.author_id)} fragt im Forum`,b:p.title,h:'#/post/'+encodeURIComponent(p.id)})});
  const mine=new Set(S.posts.filter(p=>p.author_id===me).map(p=>p.id)),myC=new Set(S.comments.filter(c=>c.author_id===me).map(c=>c.id));
  S.comments.forEach(c=>{if(c.author_id!==me&&(mine.has(c.post_id)||myC.has(c.parent_id)))out.push({at:c.created_at,ic:'reply',t:c.ki?'Die KI hat geantwortet':`${uname(c.author_id)} hat geantwortet`,b:c.body,h:'#/post/'+encodeURIComponent(c.post_id)})});
  if(isAdmin())S.profiles.filter(p=>!p.approved).forEach(p=>out.push({at:p.created_at,ic:'konto',t:'Neues Konto wartet',b:`${nameOf(p)} möchte in den Lernplan`,h:'#/dashboard/konten'}));
  out.forEach(x=>x.neu=String(x.at)>seen);
  // Erinnerungen: Tests in den nächsten 3 Tagen (zählen einmal pro Tag als neu)
  const rem=upcoming().filter(t=>daysTo(t.date)<=3).map(t=>{const n=daysTo(t.date);return {at:t0+'T00:00:00',ic:'rem',t:n===0?`Heute: ${t.subject} ${t.kind}`:n===1?`Morgen: ${t.subject} ${t.kind}`:`In ${n} Tagen: ${t.subject} ${t.kind}`,b:t.title,h:testHref(t.id),neu:seen.slice(0,10)<t0,rem:true}});
  return rem.concat(out.sort((a,b)=>String(b.at).localeCompare(String(a.at)))).slice(0,30);
}
function bellHtml(){
  const n=mitteilungen().filter(x=>x.neu).length;
  return `<div class="bell"><button class="bellb" type="button" data-act="bell" aria-expanded="false" aria-label="Mitteilungen${n?', '+n+' neu':''}">${BELL}${n?`<span class="badge">${n>9?'9+':n}</span>`:''}</button><div class="bpan" hidden></div></div>`;
}
const MIC={konto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2 21a8 8 0 0 1 13-6M19 14v6M16 17h6"/></svg>',test:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',mat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13"/></svg>',forum:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',reply:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v5"/></svg>',rem:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M5 3 2 6M19 3l3 3"/></svg>'};
function bellPanel(){
  const L=mitteilungen();
  return `<div class="bph"><b>Mitteilungen</b>${pushState()==='an'?'':`<button type="button" class="btn sm" data-act="pushgo">Aufs Handy</button>`}</div>
  ${L.length?`<ul class="bpl">${L.map(x=>`<li${x.neu?' class="neu"':''}><a href="${esc(x.h)}"><span class="bpi bpi-${x.ic}" aria-hidden="true">${MIC[x.ic]}</span><span class="bpt"><b>${esc(x.t)}${x.neu?'<i class="bpdot" title="neu"></i>':''}</b><span>${esc(String(x.b).slice(0,90))}</span>${x.rem?'':`<small>${ago(x.at)}</small>`}</span></a></li>`).join('')}</ul>`:'<p class="hint" style="padding:14px">Noch keine Mitteilungen.</p>'}`;
}
function openBell(b){
  const pan=b.nextElementSibling,open=pan.hidden;
  document.querySelectorAll('.pdrop:not([hidden]),.bpan:not([hidden])').forEach(x=>{if(x!==pan)x.hidden=true});
  if(open){pan.innerHTML=bellPanel();const nw=new Date().toISOString();try{localStorage.setItem(mitKey(),nw)}catch(e){}gelSave('mitteilungen',nw);const bd=b.querySelector('.badge');if(bd)bd.remove()}
  pan.hidden=!open;b.setAttribute('aria-expanded',String(open));if(open&&matchMedia('(max-width:600px),(orientation:portrait) and (pointer:coarse) and (max-width:1100px)').matches)pan.style.top=Math.round(b.getBoundingClientRect().bottom+8)+'px';else pan.style.top='';
}

/* ---------- Zum Homebildschirm (PWA) ---------- */
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
addEventListener('appinstalled',()=>{installEvt=null;toast('Lernplan ist jetzt auf deinem Homebildschirm.')});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
async function install(){
  if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;return}
  const ios=isIOS();
  sheet(`<h3>Zum Homebildschirm</h3>${ios?`<ol class="steps2"><li>Unten in Safari auf <b>Teilen</b> tippen <span class="kbd">⬆︎</span></li><li><b>Zum Home-Bildschirm</b> wählen</li><li>Oben rechts <b>Hinzufügen</b> tippen</li></ol><p class="hint">Nur in Safari.</p>`
    :`<ol class="steps2"><li>Im Browser das Menü <span class="kbd">⋮</span> öffnen</li><li><b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b> wählen</li></ol>`}`);
}
function sheet(html){
  let d=$('sheet');if(!d){d=document.createElement('div');d.id='sheet';document.body.appendChild(d)}
  d.innerHTML=`<div class="shbg" data-act="sheetx"></div><div class="shc" role="dialog" aria-modal="true">${html}<div class="row"><button class="btn pri" type="button" data-act="sheetx">Verstanden</button></div></div>`;
  d.hidden=false;const b=d.querySelector('.btn');if(b)b.focus();
}
if('serviceWorker' in navigator&&/^https:|^http:\/\/localhost/.test(location.href))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});

/* ---------- Mitteilungen aufs Handy (Web Push) ---------- */
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!!CFG.vapid;
let pushSub=null;
function pushState(){if(!pushOk())return 'nein';if(Notification.permission==='denied')return 'blockiert';return myAbo()?'an':'aus'}
async function pushInit(){if(!pushOk())return;try{const r=await navigator.serviceWorker.getRegistration();pushSub=r?await r.pushManager.getSubscription():null}catch(e){pushSub=null}
  // Erlaubt, aber Abo fehlt in der Datenbank (z. B. App neu zum Homebildschirm hinzugefügt): still neu anmelden
  try{if(Notification.permission==='granted'&&S.me&&(!pushSub||!myAbo())&&!localStorage.getItem('lernplan-push-aus'))pushOn(true).catch(()=>{})}catch(e){}}
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const myAbo=()=>pushSub&&S.abos.find(a=>a.endpoint===pushSub.endpoint);
async function pushOn(still){
  if(!pushOk()){if(still)return;toast(isIOS()&&!standalone()?'Auf dem iPhone zuerst zum Homebildschirm hinzufügen.':'Dieser Browser kann keine Mitteilungen.');return}
  const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Mitteilungen sind im Browser nicht erlaubt.');route();return}
  const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
  const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(CFG.vapid)});
  const j=sub.toJSON(),old=S.abos.find(a=>a.endpoint===sub.endpoint);
  const row={user_id:S.me.id,endpoint:sub.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,arten:old?old.arten:['tests','forum','erinnerung']};
  const r=await api.upsert('push_abos',row,'endpoint');pushSub=sub;S.abos=S.abos.filter(a=>a.endpoint!==sub.endpoint).concat(r&&r[0]?r[0]:row);
  try{localStorage.removeItem('lernplan-push-aus')}catch(e){}
  if(still)return;toast('Mitteilungen sind an.');route();
}
async function pushOff(){
  const a=myAbo();try{if(pushSub)await pushSub.unsubscribe()}catch(e){}
  if(a&&a.id)await api.remove('push_abos',a.id).catch(()=>{});
  S.abos=S.abos.filter(x=>x!==a);pushSub=null;try{localStorage.setItem('lernplan-push-aus','1')}catch(e){}toast('Mitteilungen sind aus.');route();
}
async function pushArt(k,on){
  const a=myAbo();if(!a)return;const arten=new Set(a.arten||[]);on?arten.add(k):arten.delete(k);
  a.arten=[...arten];try{await api.update('push_abos',a.id,{arten:a.arten})}catch(e){toast(errText(e))}
}
// Nach dem Anlegen: Funktion "push" benachrichtigt die anderen. Fehler stören nicht.
async function pushProbe(){try{const r=await api.push({art:'probe'});toast(r&&r.gesendet?'Gesendet. Kommt gleich aufs Handy.':'Nicht angekommen'+(r&&r.fehler&&r.fehler[0]?': '+r.fehler[0]:'.'))}catch(e){toast(errText(e))}}
const notify=(art,id)=>{if(api.push&&id)api.push({art,id}).catch(()=>{})};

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
  const pd=document.querySelector('.pdrop:not([hidden])');if(pd&&!e.target.closest('.pm')){pd.hidden=true;const av=document.querySelector('.av');if(av)av.setAttribute('aria-expanded','false')}
  if(e.target.closest('.pdrop a,.pdrop button')){const d=e.target.closest('.pdrop');d.hidden=true}
  const bp=document.querySelector('.bpan:not([hidden])');if(bp&&(!e.target.closest('.bell')||e.target.closest('.bpan a'))){bp.hidden=true;const bb=document.querySelector('.bellb');if(bb)bb.setAttribute('aria-expanded','false')}
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id;
  if(['nstar','ndel','ncopy','nedit','nabbr','ncopyall','nki','noteref','kinote'].includes(a)){noteAct(a,b);return}
  if(['blflip','blok','blquiz','blqflip','blqyes','blqno','blqagain','blqzu','blprint','blgo'].includes(a)&&a!=='blprint'&&a!=='blgo'){blAct(a,b,e);return}
  if(a==='blprint'){window.print();return}
  if(a==='blgo'){e.preventDefault();const el=$('bl-'+b.dataset.i);if(el)el.scrollIntoView({behavior:P.motion?'smooth':'auto',block:'start'});return}
  if(['shflip','shq','shlike','shmerk','shkom','shzu','shki','shteil','shkdel','shton'].includes(a)){shAct(a,b);return}
  if(a==='atab'){S.authTab=id;renderAuth()}
  else if(a==='logout'){api.signOut().catch(()=>{});S.session=null;S.abos=[];S.fort=[];S.fortZ=null;S.authTab='login';S.q=null;S.newPost=false;S.replyTo=null;S.filter='Alle';S.renaming=null;S.ki={};S.kiBusy=false;S.progress=[];S.lern=[];S.sim=null;S.sp=null;S.kz=null;S.pq=null;S.askRef=null;stopSim();document.body.classList.remove('lock');location.hash='';start()}
  else if(a==='recheck')start(true);
  else if(a==='ask')startAsk(b.dataset.ref);
  else if(a==='askn'){const w=b.closest('.ask'),nx=w&&w.nextElementSibling;if(nx&&nx.classList.contains('askl')){nx.remove();b.setAttribute('aria-expanded','false')}else if(w){w.insertAdjacentHTML('afterend',askList(b.dataset.ref));b.setAttribute('aria-expanded','true')}}
  else if(a==='lstep'){S.lstep[id]=+b.dataset.v;route();window.scrollTo({top:0,behavior:smooth()})}
  else if(a==='ldone'){const l=S.inhalte.find(x=>x.id===id);if(l){const ls=myLs(l.test_id);ls.lektionen[id]={done:true,at:ymd(today())};saveLs(l.test_id);const nx=b.dataset.next;S.lstep[nx]=0;toast('Lektion geschafft!');location.hash='#/test/'+encodeURIComponent(l.test_id)+(nx?'/lektion/'+encodeURIComponent(nx):'')}}
  else if(a==='lpick'){const lid=b.dataset.ctx,l=S.inhalte.find(x=>x.id===lid),q=l&&checkQs(l).find(x=>x.id===b.dataset.q);if(q){(S.lcheck[lid]=S.lcheck[lid]||{})[q.id]=+id;answer(l.test_id,q.id,+id===q.c);route()}}
  else if(a==='ppick'&&S.pq&&S.pq.picked==null){const tid=b.dataset.ctx,q=fragenOf(tid).find(x=>x.id===b.dataset.q);if(q){S.pq.picked=+id;if(+id===q.c)S.pq.ok++;answer(tid,q.id,+id===q.c);route();const n=$('nextBtn');if(n)n.focus({preventScroll:true})}}
  else if(a==='pqnext'&&S.pq){S.pq.i++;S.pq.picked=null;route()}
  else if(a==='pqagain'){S.pq=null;route()}
  else if(a==='spick'){const tid=b.dataset.ctx,q=fragenOf(tid).find(x=>x.id===b.dataset.q);if(q){S.spick[q.id]=+id;answer(tid,q.id,+id===q.c);route()}}
  else if(a==='kflip'&&S.kz){if(getSelection&&String(getSelection()).trim())return;S.kz.flip=!S.kz.flip;route()}
  else if(a==='kok'||a==='kno')rateCard(b.dataset.test,id,a==='kok');
  else if(a==='kall'){const tid=b.dataset.test;S.kz={key:tid+'|'+(id||''),q:String(id||'').startsWith('set:')?kSpread(shuffle(setCards(tid,id.slice(4)).map(k=>k.id))):kSpread(shuffle(inhOf(tid,'karte',id||'').map(k=>k.id))),i:0,flip:false,ok:0};route()}
  else if(a==='simgo')startSim(b.dataset.test);
  else if(a==='simpick'&&S.sim){S.sim.ans[S.sim.i]=+id;route()}
  else if(a==='simnext'&&S.sim){if(S.sim.i+1<S.sim.ids.length){S.sim.i++;route()}else finishSim()}
  else if(a==='simnew'){S.sim=null;route()}
  else if(a==='kihelp')kiHelp(b);
  else if(a==='kiforum')kiForum(id,b.dataset.c||'');
  else if(a==='lernvorlage'){const ta=$('lJson');if(ta&&!ta.value.trim())ta.value=LERN_VORLAGE(b.dataset.test)}
  else if(a==='setrole'){const v=b.dataset.v;setProfile(id,v==='admin'?{role:'admin'}:{role:'student',can_upload:v==='upl'},v==='admin'?'Ist jetzt Admin.':v==='upl'?'Ist jetzt Uploader.':'Ist jetzt Mitglied.')}
  else if(a==='pmenu'){const d=b.nextElementSibling,o=d.hidden;d.hidden=!o;b.setAttribute('aria-expanded',String(o))}
  else if(a==='bell')openBell(b);
  else if(a==='sp')spAct(b.dataset.k,b.dataset.v);
  else if(a==='pushgo'){const bp2=b.closest('.bpan');if(bp2)bp2.hidden=true;if(pushState()==='aus')pushOn().catch(e2=>toast(errText(e2)));else{const go=()=>{const g=$('mitteilungen');if(g)g.scrollIntoView({behavior:smooth(),block:'start'})};if(location.hash==='#/einstellungen')go();else{location.hash='#/einstellungen';setTimeout(go,80)}}}
  else if(a==='install')install();
  else if(a==='sheetx'){const d=$('sheet');if(d)d.hidden=true}
  else if(a==='untisjetzt')untisJetzt(b);
  else if(a==='dsort'){const k=b.dataset.k;if(S.dsort===k)S.ddir=-(S.ddir||-1);else{S.dsort=k;S.ddir=k==='name'?1:-1}route()}
  else if(a==='untisweg'){if(b.dataset.armed){api.rpc('untis_loeschen',{}).then(()=>{toast('Untis getrennt.');return reload()}).catch(e=>toast(errText(e)))}else{b.dataset.armed='1';b.textContent='Wirklich trennen?'}}
  else if(a==='pushprobe'){b.disabled=true;pushProbe().finally(()=>{if(b.isConnected)b.disabled=false})}
  else if(a==='pushon'){b.disabled=true;pushOn().catch(e2=>{toast(errText(e2));route()})}
  else if(a==='pushoff'){b.disabled=true;pushOff().catch(e2=>{toast(errText(e2));route()})}
  else if(a==='day')zoomDay(b);
  else if(a==='calnav')calNav(b.dataset.v);
  else if(a==='dayback')unzoomDay();
  else if(a==='filter'){S.filter=id;route()}
  else if(a==='pref'){const k=b.dataset.k;savePrefs({[k]:k==='weeks'?+b.dataset.v:b.dataset.v});route()}
  else if(a==='prefreset'){savePrefs(Object.assign({},PREF0,{v:2}));route();toast('Einstellungen zurückgesetzt.')}
  else if(a==='fsort'){S.fsort=id;route()}
  else if(a==='newpost'){S.newPost=!S.newPost;if(!S.newPost)S.askRef=null;route()}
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
  else if(a==='kineu'){delete S.ki[id];kiSave();route()}
  else if(a==='askki')startKi(b.dataset.ref);
  else if(a==='kisug'){const ta=$('kiFrage'),f=$('fKi');if(ta&&f&&!S.kiBusy){ta.value=b.dataset.q||'';f.requestSubmit()}}
  else if(a==='kiquiz')kiQuiz(id,b);
  else if(a==='del'){if(b.dataset.armed)doDelete(b.dataset.t,id);else{b.dataset.armed='1';const o=b.innerHTML,ico=b.classList.contains('ibtn')||b.classList.contains('pdel');b.textContent=ico?'Löschen?':'Wirklich löschen?';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.innerHTML=o}},4000)}}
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
let erT=0;
// Klasse: immer nur eine Gruppe offen, Namensliste bleibt im Kasten (nicht über den Rand)
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.bp.grp')||!d.open)return;
  document.querySelectorAll('details.bp.grp[open]').forEach(x=>{if(x!==d)x.open=false});
  const gl=d.querySelector('.gl'),box=d.closest('.card')||document.body;if(!gl)return;gl.style.marginLeft='0px';
  const r=gl.getBoundingClientRect(),b=box.getBoundingClientRect(),pad=10;let dx=0;
  if(r.left<b.left+pad)dx=b.left+pad-r.left;else if(r.right>b.right-pad)dx=b.right-pad-r.right;gl.style.marginLeft=dx+'px'},true);
document.addEventListener('click',e=>{if(!e.target.closest('details.bp.grp'))document.querySelectorAll('details.bp.grp[open]').forEach(x=>x.open=false)});
document.addEventListener('input',e=>{const el=e.target;if(el.id==='noteQ'){const q=el.value.trim().toLowerCase();document.querySelectorAll('#noteList .note').forEach(n=>{n.hidden=!!q&&!n.textContent.toLowerCase().includes(q)});document.querySelectorAll('#noteList .ngrp').forEach(g=>{g.hidden=![...g.querySelectorAll('.note')].some(n=>!n.hidden)})}
  else if(el.id==='noteIn'||(el.tagName==='TEXTAREA'&&el.closest('.nedit'))){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,320)+'px'}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&e.target.closest&&e.target.closest('#fNote,.nedit')){e.preventDefault();e.target.closest('form').requestSubmit()}});
document.addEventListener('input',e=>{if(e.target.id==='kiFrage'&&e.target.closest('.kibar')){e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,140)+'px'}});
document.addEventListener('input',e=>{const lid=e.target.dataset&&e.target.dataset.erkl;if(!lid)return;const tid=e.target.dataset.test,v=e.target.value;clearTimeout(erT);erT=setTimeout(()=>{myLs(tid).erkl[lid]=v;saveLs(tid)},700)});
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.kith!=null){location.hash='#/ki/'+encodeURIComponent(d.kith)+(e.target.value?'/'+encodeURIComponent(e.target.value):'');return}if(d.pref)savePrefs({[d.pref]:e.target.checked});if(d.part)pushArt(d.part,e.target.checked);if(d.fortz)setFortZeigen(e.target.checked)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='kiFrage'&&e.target.closest('.kibar')){e.preventDefault();const f=$('fKi');if(f&&e.target.value.trim())f.requestSubmit();return}});
window.addEventListener('hashchange',()=>{if(S.blq){S.blq=null;blQPaint()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(S.blq){S.blq=null;blQPaint();return}const d=$('sheet');if(d&&!d.hidden)d.hidden=true;document.querySelectorAll('.bpan:not([hidden]),.pdrop:not([hidden])').forEach(x=>x.hidden=true)}});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('qdet'))S.qOpen=e.target.open},true);
document.addEventListener('reset',e=>{const f=e.target;if(f.id==='fQuiz')setTimeout(()=>{f.dataset.id='';const h=$('fQuizH');if(h)h.textContent='Quiz anlegen'},0)});
document.addEventListener('submit',async e=>{
  e.preventDefault();
  if(e.target.hasAttribute('data-sptip')){const i=$('tipIn');if(i&&i.value.trim())spAct('tip',i.value);return}
  if(e.target.id==='fNote'){const f=e.target,ta=$('noteIn'),tx=ta.value.trim();if(!tx){ta.focus();return}const th=$('noteTh');
    const r=await addNote({tid:f.dataset.test,thema:th?th.value||null:null,text:tx,wichtig:!!($('noteWi')&&$('noteWi').checked),still:true});if(r){ta.value='';route();const n=$('noteIn');if(n)n.focus()}return}
  if(e.target.classList.contains('nedit')){const f=e.target,tx=f.querySelector('textarea').value.trim();if(!tx)return;await updNote(f.dataset.id,{text:tx});route();return}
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
      else{const r=await api.insert('tests',data);notify('test',r&&r.id);f.reset();toast('Test angelegt.');await loadAll().catch(()=>{});location.hash=editHref(r.id)}
    }else if(f.id==='fShorts'){
      const files=[...$('shFiles').files],info=$('shUpInfo'),btn=$('shUpBtn');if(!files.length){toast('Wähle Videos aus.');return}
      const bad=files.find(x=>!(typeOf(x)||'').startsWith('video/'));if(bad){toast(`„${bad.name}“ ist kein MP4-, MOV- oder WebM-Video.`);return}
      const big=files.find(x=>x.size>MAX_FILE);if(big){toast(`„${big.name}“ ist ${mb(big.size)} groß, erlaubt sind 50 MB.`);return}
      busy(true);let ok=0;const fehl=[];
      try{for(let i=0;i<files.length;i++){const x=files[i];if(info)info.textContent=`Video ${i+1} von ${files.length} lädt hoch (${mb(x.size)}) …`;if(btn)btn.disabled=true;
        let path='';try{path=await api.upload(x,typeOf(x));await api.insert('materials',{test_id:f.dataset.test,kind:'shorty',title:x.name.replace(/\.[a-z0-9]+$/i,'').replace(/[_]+/g,' ').trim().slice(0,120),storage_path:path});ok++}
        catch(err){fehl.push(x.name);if(path){try{await api.removeFiles([path])}catch(e2){}}console.warn(err)}}}
      finally{if(btn)btn.disabled=false}
      toast(fehl.length?`${ok} hochgeladen, ${fehl.length} fehlgeschlagen: ${fehl.slice(0,3).join(', ')}`:`${ok} ${ok===1?'Video':'Videos'} hochgeladen.`);await reload();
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
      try{const rm=await api.insert('materials',row);notify('material',rm&&rm.id)}catch(err){if(row.storage_path){try{await api.removeFiles([row.storage_path])}catch(x){}}throw err}
      f.reset();toast('Hinzugefügt.');await reload();
    }else if(f.id==='fLern'){
      let j;try{j=JSON.parse($('lJson').value)}catch(x){toast('Das ist kein gültiges JSON.');return}
      const res=lernRows(j,f.dataset.test);if(res.err){toast(res.err);return}
      busy(true);if(res.themen.length)await api.upsert('themen',res.themen);if(res.inhalte.length)await api.upsert('inhalte',res.inhalte);
      f.reset();toast(`Gespeichert: ${res.themen.length} Themen, ${res.inhalte.length} Inhalte.`);await reload();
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
    }else if(f.id==='fShk'){await shKomSend();
    }else if(f.id==='fKi'){
      const ta=$('kiFrage'),frage=ta.value.trim(),tid=f.dataset.test||'',key=f.dataset.key||tid;if(!frage||S.kiBusy)return;
      const log=S.ki[key]=S.ki[key]||[],verlauf=log.slice(-6);
      log.push({role:'user',content:frage});ta.value='';S.kiBusy=key;paintKi(key);busy(true);
      try{
        const r=await api.ki({art:'frage',test_id:tid||undefined,thema_id:f.dataset.thema||undefined,frage,verlauf});
        log.push({role:'assistant',content:String(r&&r.text||'').trim()||'Die KI hat nichts geantwortet. Versuch es nochmal.'});
        if(r&&typeof r.rest==='number'&&r.rest>=0&&r.rest<=3)toast(r.rest?`Du hast heute noch ${r.rest} KI-${r.rest===1?'Frage':'Fragen'}.`:'Das war deine letzte KI-Frage für heute.');
      }catch(err){log.pop();if(!ta.value)ta.value=frage;throw err}
      finally{S.kiBusy=false;paintKi(key);kiSave()}
    }else if(f.id==='fUntis'){
      busy(true);await api.rpc('untis_setzen',{p_server:$('uServer').value,p_schule:$('uSchule').value,p_benutzer:$('uUser').value,p_schluessel:$('uKey').value});
      $('uKey').value='';toast('Gespeichert. Hole Daten …');busy(false);await untisJetzt(null);
    }else if(f.id==='fKlasse'){
      busy(true);await api.setSetting('klasse',$('kName').value.trim());await api.setSetting('untertitel',$('kSub').value.trim());await api.setSetting('hinweis',$('kNote').value.trim());toast('Gespeichert.');await reload();
    }else if(f.id==='fPw'){
      const a=$('pw1').value,b2=$('pw2').value,err=$('pwErr');err.textContent='';
      if(a.length<6){err.textContent='Das Passwort braucht mindestens 6 Zeichen.';return}
      if(a!==b2){err.textContent='Die Passwörter sind nicht gleich.';return}
      busy(true);try{await api.updatePassword(a);f.reset();toast('Passwort geändert.')}catch(e2){err.textContent=errText(e2)}finally{busy(false)}
    }else if(f.id==='fPost'){
      const title=$('pTitle').value.trim(),body=$('pBody').value.trim();if(!title||!body)return;
      const row={subject:$('pSubj').value,title,body};if(S.askRef){row.bezug=S.askRef;row.inhalt_id=S.askRef.inhalt_id}
      const mitKi=$('pKi')&&$('pKi').checked;
      busy(true);const r=await api.insert('posts',row);notify('post',r&&r.id);
      S.newPost=false;S.askRef=null;S.posts.push(r);location.hash='#/post/'+encodeURIComponent(r.id);
      if(mitKi&&r)kiForum(r.id,'');
    }else if(f.classList.contains('cform')){
      const ta=f.querySelector('textarea'),body=ta.value.trim();if(!body)return;
      busy(true);const r=await api.insert('comments',{post_id:f.dataset.post,parent_id:f.dataset.parent||null,body});notify('comment',r&&r.id);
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

/* Auf der Startseite (Lernplan) von oben nach unten ziehen = aktualisieren */
(()=>{
  let y0=null,x0=0,dy=0,ind=null,busyR=false;
  // Überall, außer mitten in Spiel oder Testsimulation, und nicht, wenn ein inneres Feld (z. B. KI-Chat) noch scrollen kann.
  const ok=el=>{if(!S.loaded||busyR||window.scrollY>0||document.querySelector('.dz, .sheet.open, #boot:not(.out)'))return false;
    const h=location.hash;if(/\/ueben\/spiel\//.test(h)||(/\/sim/.test(h)&&S.sim))return false;
    for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.matches&&n.matches('textarea,input,select,[data-noptr]'))return false;if(n.scrollTop>0)return false}
    return true};
  const zeig=()=>{if(!ind){ind=document.createElement('div');ind.className='ptr';ind.innerHTML='<i></i>';document.body.appendChild(ind)}return ind};
  document.addEventListener('touchstart',e=>{if(e.touches.length!==1||!ok(e.target)){y0=null;return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0},{passive:true});
  document.addEventListener('touchmove',e=>{if(y0==null)return;const t=e.touches[0];dy=t.clientY-y0;
    if(dy<=0||Math.abs(t.clientX-x0)>dy||window.scrollY>0){if(ind)ind.style.opacity=0;return}
    const el=zeig(),h=Math.min(dy*.5,80);el.style.opacity=Math.min(1,h/50);el.style.transform=`translate(-50%,${h}px) rotate(${h*4}deg)`;el.classList.toggle('bereit',h>=60)},{passive:true});
  document.addEventListener('touchend',async()=>{if(y0==null)return;y0=null;const el=ind;if(!el)return;
    if(Math.min(dy*.5,80)>=60){busyR=true;el.classList.add('laeuft');el.style.transform='translate(-50%,60px)';
      try{await reload()}finally{busyR=false;el.classList.remove('laeuft','bereit');el.style.opacity=0;el.style.transform='translate(-50%,0)'}}
    else{el.style.opacity=0;el.style.transform='translate(-50%,0)'}},{passive:true});
})();

/* iPhone-App vom Homebildschirm: Ist das Fenster kürzer als der Bildschirm, liegt unter fest unten
   stehenden Leisten schon Platz. Dann den Sicherheitsabstand für den Home-Balken um diese Lücke kürzen. */
(()=>{const fix=()=>{let g=0;try{if(navigator.standalone){const h=matchMedia('(orientation: landscape)').matches?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height);g=Math.max(0,Math.min(60,h-window.innerHeight))}}catch(e){}
  document.documentElement.style.setProperty('--vgap',g+'px')};
  fix();window.addEventListener('resize',fix);window.addEventListener('orientationchange',()=>setTimeout(fix,300));})();

/* ---------- Start ---------- */
(async()=>{
  if(!api){renderSetup();return}
  try{S.session=await api.session()}catch(e){S.session=null}
  api.onAuth((ev,s)=>{S.session=s;start()});
  start();
})();
})();
