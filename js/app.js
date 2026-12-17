'use strict';
VERBS.forEach(v=>{v.pic=VPICS[v.v]||null});
CHAPTERS.sort((x,y)=>x.k-y.k);
/* Sigue – app logic */
const NOUNS=[...WORDS_BASE,...(typeof WORDS_MORE!=='undefined'?WORDS_MORE:[])].map(([a,w,pl,en,ch,ex,exEn,type],i)=>({id:'n'+i,a,w,pl,en,ch,ex,exEn,type:type||(a?'noun':'word'),pic:PICS[w]||null}));

/* ---------- STORAGE ---------- */
const KEY='sigue-v1';
const fresh=()=>({cards:{},chap:{},mis:{},days:[],tot:0,cor:0,set:{auto:false,slow:false},newToday:{d:'',n:0}});
let S;
try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'null')||{})}catch(e){S=fresh()}
const save=(noSync)=>{if(!noSync)S.mod=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(!noSync&&typeof scheduleSync==='function')scheduleSync()};
const today=()=>new Date().toISOString().slice(0,10);
function activity(ok){const d=today();if(!S.days.includes(d))S.days.push(d);S.tot++;if(ok)S.cor++;save()}
function streak(){let n=0;const set=new Set(S.days);const d=new Date();if(!set.has(today()))d.setDate(d.getDate()-1);while(set.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1)}return n}
function miss(key,label,kind,link){const m=S.mis[key]||{label,kind,link,n:0};m.n++;m.t=Date.now();S.mis[key]=m;save()}
function hit(key){if(S.mis[key]){S.mis[key].n=Math.max(0,S.mis[key].n-1);if(!S.mis[key].n)delete S.mis[key];save()}}

/* ---------- SPACED REPETITION ---------- */
const DAY=864e5;
const allW=()=>NOUNS.concat(S.custom||[]);
const wordById=id=>allW().find(x=>x.id===id);
function noteToday(id){if(!S.tw||S.tw.d!==today())S.tw={d:today(),ids:[]};if(!S.tw.ids.includes(id))S.tw.ids.push(id)}
function due(){const now=Date.now();return allW().filter(n=>S.cards[n.id]&&S.cards[n.id].due<=now)}
function unseen(){return [...(S.custom||[]).slice().reverse(),...NOUNS].filter(n=>!S.cards[n.id])}
function newLeft(){if(S.newToday.d!==today())S.newToday={d:today(),n:0};return Math.max(0,10-S.newToday.n)}
function preview(id,g){const c=S.cards[id]||{iv:0,ef:2.5};const iv=c.iv||0;
 if(g===0)return{iv:0,txt:'1 min'};
 let n=g===1?Math.max(1,Math.round(iv*1.2)):g===2?(iv<1?1:iv<3?3:Math.round(iv*c.ef)):(iv<1?4:Math.round(iv*c.ef*1.4));
 return{iv:n,txt:n===1?'1 day':n+' days'}}
function grade(id,g){const c=S.cards[id]||{iv:0,ef:2.5,reps:0,lapses:0};
 if(!S.cards[id]){if(S.newToday.d!==today())S.newToday={d:today(),n:0};S.newToday.n++}
 const p=preview(id,g);c.iv=p.iv;c.reps++;
 if(g===0){c.lapses++;c.ef=Math.max(1.3,c.ef-.2);c.due=Date.now()+60e3}else{c.due=Date.now()+p.iv*DAY;if(g===1)c.ef=Math.max(1.3,c.ef-.15);if(g===3)c.ef+=.15}
 S.cards[id]=c;activity(g>0);
 noteToday(id);const n=wordById(id);if(g===0)miss('w:'+id,(n.a?n.a+' ':'')+n.w,'Palabras','#words');else hit('w:'+id)}

/* ---------- SPEECH ----------
 Order: 1) recorded audio files (audio/index.json, made once with scripts/make-audio.mjs)
        2) natural Claude voice (only on claude.ai test page)  3) best Latin American Spanish browser voice */
let tts=null,voice=null,AUDIO=null,curAudio=null;
try{if(window.claude&&claude.use)claude.use('tts').then(t=>{tts=t}).catch(()=>{})}catch(e){}
try{fetch('audio/index.json').then(r=>r.ok?r.json():null).then(j=>{AUDIO=j}).catch(()=>{})}catch(e){}
const hasAudio=()=>!!(AUDIO&&Object.keys(AUDIO).length);
function hkey(t){t=t.replace(/\*\*/g,'').replace(/\s+/g,' ').trim();let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang));
 // prefer Latin American voices (es-US, es-MX, es-419, es-CO…) over Spain (es-ES)
 const score=v=>(/natural|neural|online|premium|enhanced|google/i.test(v.name)?10:0)+(/^es(-|_)(US|MX|419|CO|AR|CL|PE)/i.test(v.lang)?6:/^es(-|_)ES/i.test(v.lang)?0:2)+(v.localService?0:1);
 voice=vs.sort((x,y)=>score(y)-score(x))[0]||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function stopAll(){try{if(curAudio){curAudio.pause();curAudio=null}}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
function playOne(t,done,who){t=t.replace(/\*\*/g,'');
 const k=hkey(t)+(who==='b'?'b':''),f=AUDIO&&(AUDIO[k]||AUDIO[hkey(t)]);
 if(f){try{const a=new Audio('audio/'+f);a.playbackRate=S.set.slow?.8:1;curAudio=a;a.onended=()=>{curAudio=null;done&&done()};a.onerror=()=>{curAudio=null;browserSay(t,done)};a.play().catch(()=>browserSay(t,done));return}catch(e){}}
 browserSay(t,done)}
function browserSay(t,done){try{const u=new SpeechSynthesisUtterance(t);u.lang=voice?voice.lang:'es-MX';if(voice)u.voice=voice;u.rate=S.set.slow?.7:.95;if(done)u.onend=done;speechSynthesis.speak(u)}catch(e){toast('Audio is not available here');done&&done()}}
function say(raw){const t=raw.replace(/\*\*/g,'');stopAll();
 const f=AUDIO&&AUDIO[hkey(t)];
 if(!f&&tts){tts.speak(t,{language:'es',rate:S.set.slow?.75:1}).catch(err=>{if(!err||err.code!=='busy')browserSay(t)});return}
 playOne(t)}
const voiceName=()=>hasAudio()?'Recorded Spanish voice':tts?'Natural voice (Claude)':voice?voice.name+' (browser)':'Browser default';

/* ---------- HELPERS ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bold=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const norm=s=>String(s).toLowerCase().replace(/[.!?,¿¡]/g,'').replace(/\s+/g,' ').trim();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ICON={
 back:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
 speak:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
 flame:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 2 3 4"/></svg>',
 cards:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>',
 book:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2"/><path d="M8 7h7M8 11h5"/></svg>',
 verb:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h6"/><path d="M17 15l3 3-3 3"/></svg>',
 art:'<span aria-hidden="true" style="display:flex;gap:4px"><i style="width:10px;height:26px;border-radius:4px;background:#2F5BD3"></i><i style="width:10px;height:26px;border-radius:4px;background:#D9483B"></i></span>',
 bulb:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>'};
const back=(href,label)=>`<a class="back" href="${href}" aria-label="${label||'Back'}">${ICON.back}</a>`;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),1800)}
function nav(on){const items=[['home','Hoy'],['words','Palabras'],['grammar','Gramática'],['verbs','Verbos'],['progress','Yo']];
 return `<nav class="bn" aria-label="Main">${items.map(([h,l])=>`<a href="#${h}" class="${on===h?'on':''}" ${on===h?'aria-current="page"':''}><i></i>${l}</a>`).join('')}</nav>`}
function render(html,navOn){$('#app').innerHTML=`<main>${html}</main>${navOn?nav(navOn):''}`;window.scrollTo(0,0)}
const chapDone=k=>{const c=CHAPTERS.find(x=>x.k===k);const d=S.chap[k]||{};return c&&c.ex.every((_,i)=>d[i])};
const bookKap=()=>S.book||1;
const reached=k=>k<=bookKap();
function currentChap(){const r=CHAPTERS.filter(c=>c.k<=bookKap());return r.length?r[r.length-1]:CHAPTERS[0]}
const TN={pr:'Presente',pf:'Pretérito',pt:'Imperfecto'};
const vst=(v,t)=>(S.vb||{})[v.v+':'+t];
function markVerb(v,t,ok){S.vb=S.vb||{};const k=v.v+':'+t;const c=S.vb[k]||{iv:0};
 if(ok){c.iv=c.iv?Math.round(c.iv*2.5):1;c.known=true}else c.iv=0;
 c.due=Date.now()+(c.iv?c.iv*DAY:10*60e3);S.vb[k]=c;save()}
const verbKnown=(v,t)=>{const c=vst(v,t);return !!(c&&c.known&&c.iv>0)};
const sessionTenses=()=>bookKap()>=12?['pr','pf','pt']:bookKap()>=10?['pr','pf']:['pr'];
function verbPlan(max){const now=Date.now(),out=[],seen=new Set();
 const add=(i,t)=>{const k=i+':'+t;if(out.length<max&&!seen.has(k)){seen.add(k);out.push({i,t})}};
 Object.keys(S.mis).forEach(k=>{let m;
  if(m=k.match(/^v:(.+):(pr|pf|pt)$/)){const i=VERBS.findIndex(v=>v.v===m[1]);if(i>=0)add(i,m[2])}
  else if(m=k.match(/^aux:(.+)$/)){const i=VERBS.findIndex(v=>v.v===m[1]);if(i>=0)add(i,'pf')}});
 VERBS.forEach((v,i)=>{if(reached(v.kap))sessionTenses().forEach(t=>{const c=vst(v,t);if(c&&c.due<=now)add(i,t)})});
 VERBS.forEach((v,i)=>{if(reached(v.kap))sessionTenses().forEach(t=>{if(!vst(v,t))add(i,t)})});
 return out}
const isG=x=>x&&(x.a==='el'||x.a==='la');
function artikelPool(n){const weak=Object.keys(S.mis).filter(k=>k.startsWith('a:')).map(k=>allW().find(x=>'a:'+x.id===k)).filter(isG);
 const seen=allW().filter(x=>isG(x)&&S.cards[x.id]&&!weak.includes(x));
 return [...shuffle(weak).slice(0,Math.ceil(n/2)),...shuffle(seen)].slice(0,n)}
function clozePool(n){const ok=w=>w.ex&&(w.ex.match(/\*\*/g)||[]).length===2;
 const weak=Object.keys(S.mis).filter(k=>k.startsWith('z:')).map(k=>wordById(k.slice(2))).filter(x=>x&&ok(x));
 const seen=allW().filter(x=>S.cards[x.id]&&S.cards[x.id].reps>0&&ok(x)&&!weak.includes(x));
 return [...weak,...shuffle(seen)].slice(0,n)}
function plan(){const c=currentChap();
 const cards=[...shuffle(due()),...unseen().slice(0,newLeft())].slice(0,10);
 const a=artikelPool(8),art=a.length>=4?a:[];
 const vb=verbPlan(2);
 const gw=Object.keys(S.mis).filter(k=>k.startsWith('g:')).map(k=>{const p=k.split(':');return{c:CHAPTERS.find(x=>x.k==p[1]),i:+p[2]}}).filter(x=>x.c&&reached(x.c.k)&&x.c.k!==c.k).slice(0,2);
 const openEx=c.ex.map((_,j)=>j).filter(j=>!(S.chap[c.k]||{})[j]);
 const gc=(openEx.length?openEx:shuffle(c.ex.map((_,j)=>j))).slice(0,3).map(i=>({c,i}));
 const cz=clozePool(3);
 return{c,cards,art,cz,vb,g:[...gw,...gc]}}
function chapCount(k){const d=S.chap[k]||{};return Object.keys(d).filter(i=>d[i]).length}

/* ---------- HOME ---------- */
function home(){
 const p=plan(),c=p.c,dn=due().length,nl=Math.min(newLeft(),unseen().length),h=new Date().getHours();
 const greet=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
 const bk=CHAPTERS.find(x=>x.k===bookKap());
 render(`
 <div class="top" style="justify-content:space-between"><div class="disp" style="font-size:22px;font-weight:700">sigue<span style="color:var(--gold)">.</span></div>
  <div style="display:flex;gap:8px;align-items:center"><a href="#add" class="btn gold" style="min-height:40px;font-size:14px;padding:0 14px">+ Palabra</a><div style="display:flex;align-items:center;gap:6px;background:var(--dark);color:#fff;border-radius:99px;padding:8px 12px;font-size:13px;font-weight:600">${ICON.flame} ${streak()}</div></div></div>
 <h1 style="font-size:26px">${greet}, Nick</h1>
 ${installBtn()}
 ${S.book?'':`<a href="#book" class="card" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--ink);border:2px solid var(--gold)"><div style="flex:1"><b>Which unit are you on?</b><div class="small">Pick a unit (A1 → B1) so the daily session practises the right grammar.</div></div><b>Set →</b></a>`}
 <a href="#session" class="dark" style="display:flex;flex-direction:column;gap:14px;text-decoration:none">
  <div style="display:flex;justify-content:space-between"><span class="eyebrow" style="color:#B8BEC5">Today's session</span><span class="small">~15 min</span></div>
  <div class="chips">${p.cards.length?`<span class="chip">${p.cards.length} palabras</span>`:''}${p.art.length?`<span class="chip">${p.art.length} el/la</span>`:''}${p.cz.length?`<span class="chip">${p.cz.length} huecos</span>`:''}${p.vb.length?`<span class="chip">${p.vb.length} ${p.vb.length>1?'verbos':'verbo'}</span>`:''}<span class="chip">Unidad ${c.k} · ${p.g.length} exercises</span></div>
  <span class="btn gold" style="width:100%">Start →</span></a>
 <div class="card" style="display:flex;flex-direction:column;gap:10px">
  <div style="display:flex;align-items:center;gap:10px"><div style="flex:1"><div class="small">You're on</div><b>Unidad ${bookKap()}${bk?' · '+esc(bk.t):''}</b></div><a href="#book" class="btn soft" style="min-height:44px;font-size:14px;flex:none">Change</a></div>
  <a href="#grammar-${c.k}" style="display:flex;flex-direction:column;gap:6px;color:var(--ink);text-decoration:none"><div style="display:flex;justify-content:space-between;gap:8px"><span class="small">Practice · Unidad ${c.k}</span><span class="small">${chapCount(c.k)} / ${c.ex.length}</span></div>
  <div class="bar"><i style="width:${chapCount(c.k)/c.ex.length*100}%"></i></div></a></div>
 <div class="grid2">
  <a class="tile" href="#words">${ICON.cards}<div><b>Palabras</b><div class="small">${dn} due · ${nl} new</div></div></a>
  <a class="tile" href="#artikel">${ICON.art}<div><b>Género</b><div class="small">el · la</div></div></a>
  <a class="tile" href="#grammar">${ICON.book}<div><b>Gramática</b><div class="small">${CHAPTERS.filter(x=>reached(x.k)).length} of ${CHAPTERS.length} units reached</div></div></a>
  <a class="tile" href="#verbs">${ICON.verb}<div><b>Verbos</b><div class="small">${VERBS.filter(v=>verbKnown(v,'pr')).length} of ${VERBS.length} known</div></div></a>
  <a class="tile" href="#pares"><span class="disp" style="font-size:20px;font-weight:700">es · está</span><div><b>Pares</b><div class="small">ser/estar · por/para · pasado</div></div></a>
  <a class="tile" href="#cloze"><span class="disp" style="font-size:20px;font-weight:700">en la ___</span><div><b>Huecos</b><div class="small">words in sentences</div></div></a>
 </div>
 <a href="#dialog" class="card" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--ink)"><div style="flex:1"><b>Diálogo del día</b><div class="small">End of the day: a short dialogue with today's words, to read, hear and speak.</div></div><b>→</b></a>`,'home');bindInstall()}

/* ---------- BOOK POSITION ---------- */
function book(){
 render(`<div class="top">${back('#home')}<b style="font-size:16px">Which unit are you on?</b></div>
 <p class="small" style="margin:0">Tap the unit you're working on. The daily session practises this unit and everything before it. Verbs add the pretérito from unit 10 and the imperfecto from unit 12.</p>
 ${SECTIONS.map(([name,a,b])=>`<div><div class="small" style="margin-bottom:6px">${name} · Unidad ${a}–${b}</div><div class="kgrid">${Array.from({length:b-a+1},(_,j)=>a+j).map(k=>`<button class="k ${k===bookKap()&&S.book?'cur':CHAPTERS.some(c=>c.k===k)?'open':''}" data-k="${k}" aria-label="Unidad ${k}">${k}</button>`).join('')}</div></div>`).join('')}
 <p class="small">Outlined = has exercises. Grey units can still be set; their exercises will be added later.</p>`,null);
 document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.book=+b.dataset.k;save();toast('Set to Unidad '+S.book);location.hash='home'})}

/* ---------- FLASHCARD (shared) ---------- */
function flashcard(n,opts){
 // opts: {head, onDone, reverse}
 let flipped=false;const rev=!!opts.reverse;
 const draw=()=>{
  const p=[0,1,2,3].map(g=>preview(n.id,g).txt);
  render(`${opts.head}
  <button class="flash" id="fc" aria-label="Flip card">
   <div style="display:flex;justify-content:space-between;align-items:center;width:100%"><span style="display:flex;align-items:center;gap:10px">${n.pic?thumb(n,52):''}<span class="eyebrow">${rev?'English → Español':'Español → English'}</span></span><span class="speak" id="sp" role="button" tabindex="0" aria-label="Play pronunciation">${ICON.speak}</span></div>
   ${!flipped?(rev?`<div><div class="small" style="font-size:15px">What's the Spanish? Say the article too.</div><div class="big" style="margin-top:8px">${esc(n.en)}</div></div>`
     :`<div><div class="small" style="font-size:15px">What does it mean?</div><div class="big" style="margin-top:8px">${art(n)}${esc(n.w)}</div></div>`)
   :`<div style="display:flex;flex-direction:column;gap:10px"><div class="big">${art(n)}${esc(n.w)}</div>
     <div class="small" style="font-size:15px">${esc(n.en)}${n.a?' · Plural: '+(n.pl?(n.a==='la'?'las ':'los ')+esc(n.pl):'–'):''}${n.custom?' · <span style="font-size:11px;font-weight:700;background:var(--gold);color:#14171A;border-radius:4px;padding:1px 5px">your word</span>':''}</div>
     ${n.ch?`<div class="ch"><span>ES</span>${esc(n.ch)} (Spain)</div>`:''}
     <div class="ex">${bold(n.ex)}<br><span class="small">${esc(n.exEn)}</span></div><div id="fcspk" class="spk"></div></div>`}
   <div class="small">${flipped?'Tap to flip back':'Tap the card to reveal'}</div></button>
  ${flipped?`<div class="rate">
   <button class="again" data-g="0">Again<small>${p[0]}</small></button><button data-g="1">Hard<small>${p[1]}</small></button>
   <button class="good" data-g="2">Good<small>${p[2]}</small></button><button class="easy" data-g="3">Easy<small>${p[3]}</small></button></div>`:''}`,opts.nav);
  const nm=(n.a?n.a+' ':'')+n.w;
  $('#fc').onclick=e=>{if(e.target.closest('#sp')){say(nm+(flipped?'. '+n.ex:''));return}if(e.target.closest('.spk'))return;flipped=!flipped;draw();if(flipped&&S.set.auto)say(nm)};
  $('#sp').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();say(nm)}};
  if(flipped)speakCheck($('#fcspk'),n.ex);
  document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{grade(n.id,+b.dataset.g);opts.onDone(+b.dataset.g)});
  if(!flipped&&S.set.auto&&!rev)say(nm);
 };draw()}
const thumb=(x,sz)=>{sz=sz||40;return `<span aria-hidden="true" style="width:${sz}px;height:${sz}px;flex:none;border-radius:${sz/4}px;background:var(--bg);display:grid;place-items:center;font-size:${Math.round(sz*.55)}px;line-height:1;${x&&x.pic?'':'visibility:hidden'}">${x&&x.pic?picHTML(x.pic):''}</span>`};
function picHTML(p){const f=typeof PICFILES!=='undefined'&&PICFILES[p];return f?`<img src="pics/${f}" alt="" style="width:82%;height:82%;display:block">`:p}
const art=n=>n.a?`<span class="${n.a}">${n.a}</span> `:'';
const isReverse=n=>{const c=S.cards[n.id];return c&&c.reps>=3&&c.iv>=3&&Math.random()<.3};

/* ---------- WORDS ---------- */
function words(){
 const dn=due().length,nl=Math.min(newLeft(),unseen().length),W=allW();
 const known=Object.values(S.cards).filter(c=>c.iv>=1).length;
 const mine=(S.custom||[]).slice().reverse();
 const row=n=>{const c=S.cards[n.id];return `<div class="li" style="padding-right:6px">${thumb(n)}<button data-say="${esc((n.a?n.a+' ':'')+n.w)}" style="flex:1;background:none;border:0;text-align:left;padding:0;min-height:44px"><b>${art(n)}${esc(n.w)}</b><div class="small">${esc(n.en)}${n.ch?` · <span class="ch" style="font-size:12px"><span>ES</span>${esc(n.ch)}</span>`:''}</div></button><span class="small">${!c?'new':c.iv<1?'learning':c.iv+'d'}</span>${n.custom?`<button class="speak" data-del="${n.id}" aria-label="Delete ${esc(n.w)}" style="width:40px;height:40px;background:transparent;color:var(--mute)">✕</button>`:''}</div>`};
 render(`<div class="top" style="justify-content:space-between"><h1 style="font-size:28px">Palabras</h1><a class="btn gold" href="#add" style="min-height:44px;font-size:15px">+ Add word</a></div>
 <div class="row"><a class="btn" href="#review" ${dn+nl?'':'aria-disabled="true" style="opacity:.5;pointer-events:none"'}>Study ${Math.min(dn+nl,99)} cards</a><a class="btn soft" href="#cloze">Huecos</a></div>
 <div class="small">${dn} due for review · ${nl} new today · ${known} of ${W.length} known</div>
 ${mine.length?`<b style="font-size:15px">Your words (${mine.length})</b><div class="list">${mine.map(row).join('')}</div><b style="font-size:15px">Starter list</b>`:''}
 <div class="list">${NOUNS.map(row).join('')}</div>
 <p class="small">Tap a word to hear it. <span class="ch"><span>ES</span></span> = the word used in Spain.</p>`,'words');
 document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
 document.querySelectorAll('[data-del]').forEach(b=>{let armed=false;b.onclick=()=>{if(!armed){armed=true;b.textContent='?';b.style.color='var(--bad)';toast('Tap again to delete');return}
  S.custom=(S.custom||[]).filter(x=>x.id!==b.dataset.del);S.deleted=[...(S.deleted||[]),b.dataset.del];delete S.cards[b.dataset.del];save();words()}})}
function review(){
 const q=[...shuffle(due()),...unseen().slice(0,newLeft())];let i=0;
 const step=()=>{if(i>=q.length){render(`${doneScreen('Review done','Nothing else is due. Come back tomorrow, or practise el/la.','#artikel','el/la drill')}`,'words');return}
  const n=q[i];flashcard(n,{reverse:isReverse(n),nav:null,head:`<div class="top">${back('#words')}<div style="flex:1"><div class="small">Palabras · Review</div><div class="bar" style="margin-top:6px"><i style="width:${i/q.length*100}%"></i></div></div><b style="font-size:13px">${i+1} / ${q.length}</b></div>`,
   onDone:g=>{if(g===0)q.push(n);i++;step()}})};step()}
function doneScreen(t,s,href,label){return `<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;text-align:center"><h1 style="font-size:32px">${t}</h1><p class="small" style="font-size:16px">${s}</p><a class="btn" href="${href}">${label}</a><a class="btn soft" href="#home">Home</a></div>`}

/* ---------- ARTIKEL ---------- */
function artikelItem(n,head,onDone){
 let picked=null;
 const draw=()=>{const ok=picked===n.a;
  render(`${head}
  <div class="card" style="flex:1;min-height:300px;border-radius:28px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:12px">
   <div class="eyebrow">el or la?</div>
   <div class="big"><span class="${picked?n.a:''}" style="${picked?'':'color:var(--mute)'}">${picked?n.a:'___'}</span> ${esc(n.w)}</div>
   <div class="small" style="font-size:15px">${esc(n.en)}</div>
   ${picked?`<div class="fb ${ok?'ok':'bad'}" style="text-align:left;margin-top:8px"><b>${ok?'¡Correcto!':'It’s '+n.a+'.'}</b> ${ruleFor(n)}</div>`:''}
  </div>
  <div class="art" style="grid-template-columns:repeat(2,minmax(0,1fr))">${['el','la'].map(a=>`<button class="b-${a} ${picked===a?(ok?'sel-ok':'sel-bad'):''} ${picked&&!ok&&a===n.a?'sel-ok':''}" data-a="${a}" ${picked?'disabled':''}>${a}</button>`).join('')}</div>
  ${picked?`<button class="btn" id="nx">Siguiente →</button>`:''}`);
  document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{picked=b.dataset.a;const good=picked===n.a;activity(good);
   if(good)hit('a:'+n.id);else miss('a:'+n.id,n.a+' '+n.w,'Género','#artikel');say(n.a+' '+n.w);draw()});
  if(picked)$('#nx').onclick=()=>onDone(picked===n.a)};draw()}
function artikel(){
 const q=artikelPool(10);let i=0,score=0;
 if(q.length<4){render(doneScreen('Learn a few words first','The el/la drill uses words you have already met as flashcards, so you are never asked about a word you do not know yet.','#review','Study words'),'home');return}
 const step=()=>{if(i>=q.length){render(doneScreen(score+' / '+q.length,'Wrong ones are saved as weak spots and come back next time.','#artikel','Again'),'home');return}
  artikelItem(q[i],`<div class="top">${back('#home')}<div style="flex:1"><div class="small">el or la · words you know</div><div class="bar" style="margin-top:6px"><i style="width:${i/q.length*100}%"></i></div></div><b style="font-size:13px">${i+1} / ${q.length}</b></div>`,ok=>{if(ok)score++;i++;step()})};step()}

/* ---------- GRAMMAR ---------- */
function grammar(){
 render(`<h1 style="font-size:28px">Gramática</h1><p class="small" style="margin:0">Units from A1 to B1, in Latin American Spanish. Read the rule, then practise. You're on Unidad ${bookKap()} · <a href="#book" style="color:var(--ink)">change</a></p>
 <div class="list">${CHAPTERS.map(c=>{const n=chapCount(c.k);return `<a class="li" href="#grammar-${c.k}"><div class="grow"><b>${c.k} · ${esc(c.t)}</b><div class="small">${esc(c.sub)}</div></div><span class="small" style="white-space:nowrap">${!reached(c.k)?'later':chapDone(c.k)?'✓ done':n+' / '+c.ex.length}</span></a>`}).join('')}</div>
 <a class="li" href="#pares" style="border:2px solid var(--gold)"><div class="grow"><b>Pares · ser/estar, por/para, pretérito/imperfecto</b><div class="small">The classic problem pairs · ${CASES.length} exercises</div></div><span class="small">drill →</span></a>
 <p class="small">More units can be added as you go.</p>`,'grammar')}
function exercise(c,idx,head,onDone){exerciseCore(c,idx,head,onDone,{})}
function exerciseCore(c,idx,head,onDone,xo){xo=xo||{};
 // One retry: first wrong answer → "try again" (answer hidden); second wrong → answer shown.
 const e=c.ex[idx];let picked=null,typed='',tries=0,final=false,firstOk=false,showEn=false;const crossed=[];
 const right=()=>e.m==='mc'?picked===e.a:e.a.some(a=>norm(a)===norm(typed));
 const key='g:'+c.k+':'+idx;
 const draw=()=>{const ok=final&&right();const retry=!final&&tries===1;
  const gap=final&&e.m==='mc'?esc(e.a):'&nbsp;';
  render(`${head}
  <div style="display:flex;flex-direction:column;gap:8px;padding-top:4px">
   <div class="eyebrow">${xo.label?esc(xo.label):'Exercise '+(idx+1)} · ${e.m==='mc'?'Choose':'Type it'}</div>
   <div class="disp" style="font-size:26px;font-weight:600;line-height:1.3">${esc(e.q).replace('___','<span style="display:inline-block;min-width:80px;border-bottom:3px solid currentColor;text-align:center">'+gap+'</span>')}</div>
   ${e.h?`<div class="small" style="font-size:15px">(${esc(e.h)})</div>`:''}
   ${e.en?(final||showEn?`<div style="font-size:15px;color:var(--mute);font-style:italic">${esc(e.en)}</div>`:(e.spoil?'':`<button id="en" style="align-self:flex-start;background:none;border:0;padding:6px 0;min-height:36px;color:var(--mute);font-size:14px;font-weight:600;text-decoration:underline">Show translation</button>`)):''}</div>
  ${e.m==='mc'?`<div class="opts ${e.one?'one':''}">${e.o.map(o=>{const x=crossed.includes(o);
     const cls=final?(o===e.a?(firstOk?'ok':'show'):(x?'bad':'')):(x?'bad':'');
     return `<button class="opt ${cls}" data-o="${esc(o)}" aria-pressed="${o===picked}" ${final||x?'disabled':''} style="${x?'text-decoration:line-through;opacity:.7;':''}${!final&&o===picked?'border-color:var(--ink)':''}">${esc(o)}</button>`}).join('')}</div>`
   :`<div><label for="ti" class="small" style="font-weight:600">Your answer</label><input id="ti" class="inp ${final?(ok?'ok':'bad'):(retry?'bad':'')}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(typed)}" ${final?'readonly':''} placeholder="type here…" style="margin-top:6px">
     ${final&&!ok?`<div class="small" style="margin-top:8px;font-size:15px">Answer: <b style="color:var(--ok)">${esc(e.why.match(/^[¿¡A-ZÁÉÍÓÚÑ].*[.!?]$/)&&e.a[0].includes(' ')?e.why:e.a[0])}</b></div>`:''}</div>`}
  <div style="flex:1"></div>
  ${retry?`<div class="fb bad"><b>Not quite. Try again.</b></div>`:''}
  ${final?`<div class="fb ${ok?'ok':'bad'}"><b>${ok?(firstOk?'¡Correcto!':'Correct, on the second try.'):'Not quite.'}</b> ${esc(e.why)}${firstOk?'':' Saved to your weak spots; it comes back later.'}</div>`:''}
  <button class="btn" id="go">${final?'Siguiente →':retry?'Check again':'Check'}</button>`);
  const enb=$('#en');if(enb)enb.onclick=()=>{showEn=true;draw()};
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{picked=b.dataset.o;draw()});
  const ti=$('#ti');if(ti){ti.oninput=()=>typed=ti.value;ti.onkeydown=ev=>{if(ev.key==='Enter')$('#go').click()};if(!final){ti.focus();ti.setSelectionRange(ti.value.length,ti.value.length)}}
  $('#go').onclick=()=>{
   if(final){onDone(firstOk);return}
   if(e.m==='mc'&&!picked){toast('Pick an answer first');return}
   if(e.m==='type'&&!typed.trim()){toast('Type an answer first');return}
   if(right()){final=true;firstOk=tries===0;activity(firstOk);
    if(firstOk&&!xo.noRecord){S.chap[c.k]=S.chap[c.k]||{};S.chap[c.k][idx]=true;hit(key);save()}
    draw();return}
   if(tries===0){tries=1;activity(false);if(!xo.noRecord)miss(key,'Unidad '+c.k+' · '+c.t,'Gramática','#grammar-'+c.k);if(e.m==='mc'){crossed.push(picked);picked=null}draw();return}
   final=true;if(e.m==='mc')crossed.push(picked);draw()}};draw()}
function chapter(k){
 const c=CHAPTERS.find(x=>x.k===k);if(!c){grammar();return}
 const wasDone=chapDone(k);let i=0;
 const order=c.ex.map((_,j)=>j),requeued=new Set();const firstOpen=c.ex.findIndex((_,j)=>!(S.chap[k]||{})[j]);if(firstOpen>0)i=firstOpen;
 const step=()=>{if(i>=order.length){const nk=k+1;
   render(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;text-align:center"><h1 style="font-size:32px">Unidad ${k} ${chapDone(k)?'done':'practised'}</h1>
    <p class="small" style="font-size:16px">${chapDone(k)?'All exercises right on the first try. It will keep coming back in your daily session for review.':'A few answers needed a second try. They come back in your daily session.'}</p>
    ${bookKap()<=k&&nk<=SECTIONS[SECTIONS.length-1][2]?`<button class="btn" id="mv">Move on to Unidad ${nk}</button>`:''}
    <a class="btn soft" href="#grammar-${k}">Practise again</a><a class="btn soft" href="#home">Home</a></div>`,'grammar');
   const mv=$('#mv');if(mv)mv.onclick=()=>{S.book=nk;save();toast('Now on Unidad '+nk);location.hash='home'};return}
  const head=`<div class="top">${back('#grammar')}<div style="flex:1"><div class="small">Unidad ${k} · ${esc(c.t)}${i>=c.ex.length?' · second chance':''}</div>
   <div style="display:grid;grid-template-columns:repeat(${c.ex.length},minmax(0,1fr));gap:4px;margin-top:6px">${c.ex.map((_,j)=>`<span style="height:6px;border-radius:9px;background:${(S.chap[k]||{})[j]?'var(--ink)':j===order[i]?'var(--gold)':'var(--line)'}"></span>`).join('')}</div></div></div>
   <details class="rule" ${wasDone?'':'open'}><summary>Regla</summary><div>${c.rule}</div></details>`;
  exercise(c,order[i],head,ok=>{if(!ok&&!requeued.has(order[i])){requeued.add(order[i]);order.push(order[i])}i++;step()})};step()}

/* ---------- VERBS ---------- */
function verbs(){
 const now=Date.now();
 const pill=(v,t,l)=>{const c=vst(v,t);const k=!c?'n':c.known&&c.iv>0?(c.due<=now?'r':'k'):'x';
  const st={n:['var(--bg)','var(--mute)','not tried'],k:['var(--okbg)','var(--ok)','known'],r:['#FFF1C9','#6B5300','review due'],x:['var(--badbg)','var(--bad)','needs practice']}[k];
  return `<span title="${l}: ${st[2]}" style="font-size:11px;font-weight:700;border-radius:6px;padding:3px 6px;background:${st[0]};color:${st[1]};border:1px solid var(--line)">${l}${k==='k'?' ✓':k==='r'?' ↻':k==='x'?' ✗':''}</span>`};
 render(`<h1 style="font-size:28px">Verbos</h1>
 <p class="small" style="margin:0">${VERBS.filter(v=>verbKnown(v,'pr')).length} of ${VERBS.length} known in the presente. A tense counts as known when you fill in all six forms right without Hint or Show all.</p>
 <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:12px;color:var(--mute)"><span style="color:var(--ok);font-weight:700">✓ known</span>·<span style="color:#8A6B00;font-weight:700">↻ review due</span>·<span style="color:var(--bad);font-weight:700">✗ needs practice</span>·<span>grey = not tried</span></div>
 <div class="list">${VERBS.map((v,i)=>`<a class="li" href="#verb-${i}">${thumb(v)}<div class="grow"><b>${esc(v.v)}</b><div class="small">${esc(v.en)} · Unidad ${v.kap}${reached(v.kap)?'':' · <span style="font-size:11px;font-weight:700;background:var(--line);color:var(--ink);border-radius:4px;padding:1px 5px">later unit</span>'}</div></div>
  <span style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none">${pill(v,'pr','Pres')}<span style="display:flex;gap:4px">${pill(v,'pf','Pret')}${pill(v,'pt','Imp')}</span></span></a>`).join('')}</div>`,'verbs')}
function verb(i){verbItem(i,'pr',{})}
function verbItem(i,tenseIn,o){o=o||{};
 const v=VERBS[i];if(!v){verbs();return}
 let tense=tenseIn||'pr',hints=0,all=false,checked=false,aux=null;const typed=P.map(()=>'');
 const N=VERBS.length,prev=(i-1+N)%N,nxt=(i+1)%N;
 const sayP=SAYP;
 const draw=()=>{
  const look=!o.session&&(S.set.vmode||'practise')==='look';
  const f=v[tense],open=f.map((_,j)=>j).filter(j=>!(checked&&norm(typed[j])===norm(f[j])));
  const hinted=open.slice(0,hints);const ti=tense==='pr'?0:tense==='pf'?1:2;
  const needAux=!look&&tense==='pf'&&!aux;
  const auxBlock=tense!=='pf'?'':look
   ?`<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--dark2);font-size:13px;line-height:1.45;color:#D5D9DD">Pretérito: <b style="color:#FFC93C">${v.aux}</b>. ${AUXWHY[v.aux]}</div>`
   :`<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--dark2);display:flex;flex-direction:column;gap:8px">
     <div style="font-size:14px;font-weight:600">First: is the pretérito regular or irregular?</div>
     <div class="row">${['regular','irregular'].map(a=>`<button data-aux="${a}" ${aux?'disabled':''} style="min-height:44px;border-radius:99px;border:2px solid ${aux&&a===v.aux&&aux!==v.aux?'#6FD3A0':'transparent'};background:${aux===a?(aux===v.aux?'#1E8A5A':'#D9483B'):'#2C3137'};color:#fff;font-weight:700">${a}</button>`).join('')}</div>
     ${aux?`<div style="font-size:13px;line-height:1.45;color:${aux===v.aux?'#8FE0B8':'#FFB4AA'}">${aux===v.aux?'¡Correcto! ':'It’s '+v.aux+'. '}${AUXWHY[v.aux]}</div>`:''}</div>`;
  const rows=look
   ?`<div class="list" style="gap:6px">${P.map((p,j)=>`<div class="vrow"><label>${p}</label><span style="flex:1;font-weight:600;font-size:17px">${esc(f[j])}</span><button class="speak" data-sf="${j}" aria-label="Play ${esc(sayP[j]+' '+f[j])}" style="width:40px;height:40px">${ICON.speak}</button></div>`).join('')}</div>`
   :`<div class="list" style="gap:6px;${needAux?'opacity:.45;pointer-events:none':''}">${P.map((p,j)=>{const ok=checked&&typed[j].trim()&&norm(typed[j])===norm(f[j]);const show=all||hinted.includes(j)||(checked&&!ok);
     return `<div class="vrow ${checked?(ok?'ok':(typed[j].trim()?'bad':'')):''}"><label for="vi${j}">${p}</label><input id="vi${j}" data-j="${j}" value="${esc(typed[j])}" autocomplete="off" autocapitalize="off" spellcheck="false" ${needAux?'tabindex="-1"':''}>${show&&!ok?`<span class="ans">${esc(f[j])}</span>`:''}</div>`}).join('')}</div>
     ${needAux?'<p class="small" style="margin:0;text-align:center">Answer regular or irregular first.</p>':''}`;
  const buttons=look
   ?`<div class="row"><a class="btn soft" href="#verb-${prev}" style="font-size:15px">‹ ${esc(VERBS[prev].v)}</a><a class="btn" href="#verb-${nxt}" style="font-size:15px">${esc(VERBS[nxt].v)} ›</a></div>`
   :`<div class="row"><button class="btn ghost" id="hint" style="font-size:15px">${ICON.bulb}Hint</button><button class="btn soft" id="all" style="font-size:15px">${all?'Hide all':'Show all'}</button><button class="btn" id="chk" style="font-size:15px">${checked?(o.session?'Siguiente →':'Next verb'):'Check'}</button></div>`;
  const topHtml=o.session?o.head+`<div class="small" style="text-align:center">Fill in all six forms · ${TN[tense]}</div>`:`<div class="top">${back('#verbs')}
    <div class="seg" role="group" aria-label="Mode" style="flex:1">${[['look','Look'],['practise','Practise']].map(([k,l])=>`<button data-m="${k}" aria-pressed="${(look?'look':'practise')===k}">${l}</button>`).join('')}</div></div>
  <div class="seg" role="group" aria-label="Tense">${[['pr','Presente'],['pf','Pretérito'],['pt','Imperfecto']].map(([k,l])=>`<button data-t="${k}" aria-pressed="${tense===k}">${l}</button>`).join('')}</div>
`;
  render(`${topHtml}
  <div class="dark" style="padding:16px 18px">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
    ${o.session?'<span style="width:40px;flex:none"></span>':`<a href="#verb-${prev}" aria-label="Previous verb: ${esc(VERBS[prev].v)}" style="width:40px;height:40px;border-radius:99px;background:var(--dark2);color:#fff;display:grid;place-items:center;text-decoration:none;flex:none;font-size:20px">‹</a>`}
    <div style="flex:1;text-align:center"><div class="disp" style="font-size:30px;font-weight:700;line-height:1.1">${v.pic?`<span aria-hidden="true" style="display:inline-block;width:34px;height:34px;vertical-align:-6px;margin-right:6px;font-size:26px;line-height:34px">${picHTML(v.pic)}</span>`:''}${esc(v.v)}</div>${o.session?'':`<div style="font-size:12px;color:#B8BEC5">${i+1} / ${N}</div>`}</div>
    ${o.session?'<span style="width:40px;flex:none"></span>':`<a href="#verb-${nxt}" aria-label="Next verb: ${esc(VERBS[nxt].v)}" style="width:40px;height:40px;border-radius:99px;background:var(--dark2);color:#fff;display:grid;place-items:center;text-decoration:none;flex:none;font-size:20px">›</a>`}</div>
   <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px">
    <div class="small">${esc(v.en)} · Unidad ${v.kap}</div>
    <div style="display:flex;gap:8px;align-items:center;flex:none"><span style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:var(--gold);color:#14171A;border-radius:99px;padding:6px 10px">${esc(v.tag)}</span>
    <button class="speak" id="spv" aria-label="Play ${esc(v.v)}" style="width:40px;height:40px;background:var(--dark2);color:#fff">${ICON.speak}</button></div></div>
   ${auxBlock}
   ${v.note?`<div style="font-size:12px;color:#B8BEC5;margin-top:8px">${esc(v.note)}</div>`:''}
   <div style="margin-top:12px;background:var(--dark2);border-radius:14px;padding:10px 12px">
    <div style="display:flex;justify-content:space-between;align-items:center"><span class="eyebrow" style="font-size:11px;color:#B8BEC5">Ejemplo</span><span style="display:flex;gap:6px;align-items:center"><span style="font-size:10px;font-weight:700;background:var(--gold);color:#14171A;border-radius:4px;padding:2px 5px">A2</span><button class="speak" id="spx" aria-label="Play example" style="width:36px;height:36px;background:transparent;color:#fff">${ICON.speak}</button></span></div>
    <div style="font-size:15px;line-height:1.4">${bold(v.ex[ti][0]).replace(/<b>/g,'<b style="color:#FFC93C">')}</div><div style="font-size:13px;color:#B8BEC5">${esc(v.ex[ti][1])}</div></div>
  </div>
  ${rows}
  ${buttons}`,null);
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.set.vmode=b.dataset.m;save();checked=false;hints=0;all=false;draw()});
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tense=b.dataset.t;hints=0;all=false;checked=false;typed.fill('');draw()});
  document.querySelectorAll('[data-sf]').forEach(b=>b.onclick=()=>{const j=+b.dataset.sf;say(sayP[j]+' '+f[j])});
  document.querySelectorAll('[data-aux]').forEach(b=>b.onclick=()=>{aux=b.dataset.aux;const ok=aux===v.aux;activity(ok);if(ok)hit('aux:'+v.v);else miss('aux:'+v.v,v.v+': regular or irregular','Verbos','#verb-'+i);draw()});
  document.querySelectorAll('[data-j]').forEach(inp=>{inp.oninput=()=>{typed[+inp.dataset.j]=inp.value;if(checked){checked=false}};inp.onkeydown=e=>{if(e.key==='Enter'){const nx=$('#vi'+(+inp.dataset.j+1));if(nx)nx.focus();else $('#chk').click()}}});
  $('#spv').onclick=()=>say(v.v);$('#spx').onclick=()=>say(v.ex[ti][0]);
  if(!look){
   $('#hint').onclick=()=>{if(hints<open.length)hints++;else toast('No more hints');draw()};
   $('#all').onclick=()=>{all=!all;draw()};
   $('#chk').onclick=()=>{if(checked){if(o.session)o.onDone();else location.hash='verb-'+nxt;return}
    if(!typed.some(t=>t.trim())){toast('Type at least one form');return}
    checked=true;let wrong=0;f.forEach((x,j)=>{if(typed[j].trim()){const ok=norm(typed[j])===norm(x);activity(ok);if(!ok)wrong++}});
    const key='v:'+v.v+':'+tense;if(wrong)miss(key,v.v+' · '+TN[tense],'Verbos','#verb-'+i);else hit(key);
    const full=typed.every(t=>t.trim()),helped=hints>0||all;
    if(wrong)markVerb(v,tense,false);else if(full&&!helped){markVerb(v,tense,true);toast(v.v+' · '+TN[tense]+' known ✓')}
    else if(full&&helped)toast('All right, but with help: not counted as known yet');
    draw()}}
 };draw()}

/* speaking check: Spanish speech recognition (Latin American), result stays on screen */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let srBlocked=false;
function speakCheck(el,target){if(!el)return;
 const words=t=>norm(t.replace(/\*\*/g,'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[„"“”:;–-]/g,' ').split(' ').filter(Boolean);
 if(!SR){el.innerHTML='<div class="small">Speaking practice needs Chrome or Safari (or the phone version).</div>';return}
 if(srBlocked){el.innerHTML='<div class="small">The microphone is blocked on this test page. Speaking will work in the phone version.</div>';return}
 el.innerHTML=`<button class="btn soft spk" style="min-height:44px;font-size:14px;width:100%">🎤︎ Say it</button><div class="spr small" style="margin-top:6px;min-height:20px" aria-live="polite"></div>`;
 const btn=el.querySelector('button'),out=el.querySelector('.spr');let rec=null,heard='';
 const show=()=>{if(!heard){out.textContent='Nothing heard. Tap and try again.';return}
  const tw=words(target),hw=new Set(words(heard)),hit=tw.filter(w=>hw.has(w)).length,pct=Math.round(hit/tw.length*100);
  out.innerHTML=`You said: <i>${esc(heard)}</i><br>${tw.map(w=>`<span style="color:${hw.has(w)?'var(--ok)':'var(--bad)'};font-weight:600">${esc(w)}</span>`).join(' ')} · <b>${pct}%</b> ${pct>=80?'¡Muy bien!':'Try again'}`;activity(pct>=80)};
 btn.onclick=e=>{e.stopPropagation();
  if(rec){try{rec.stop()}catch(x){}return}
  try{rec=new SR();rec.lang='es-MX';rec.interimResults=true;rec.maxAlternatives=1;rec.continuous=false}catch(x){out.textContent='Speech recognition is not available here.';return}
  heard='';out.textContent='Listening… speak Spanish.';btn.textContent='■ Stop';
  rec.onresult=ev=>{let t='';for(const r of ev.results)t+=r[0].transcript;heard=t.trim();out.textContent='… '+heard};
  rec.onerror=ev=>{if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){srBlocked=true;out.textContent='The microphone is blocked on this test page. Speaking will work in the phone version.'}else if(ev.error!=='no-speech'&&ev.error!=='aborted')out.textContent='Speech error: '+ev.error};
  rec.onend=()=>{rec=null;btn.textContent='🎤︎ Say it';if(!srBlocked)show()};
  try{rec.start()}catch(x){rec=null;btn.textContent='🎤︎ Say it';out.textContent='Could not start the microphone.'}}}

/* ---------- ADD WORD (offline dictionary) ---------- */
let DICT=null,dictState='idle';
function loadDict(){if(dictState!=='idle')return;dictState='loading';
 if(typeof fetch!=='function'){dictState='none';return}
 fetch('dict/es-en.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{DICT=d;dictState='ready';if(location.hash==='#add')addWord()}).catch(()=>{dictState='none';if(location.hash==='#add')addWord()})}
function dictFind(q){if(!DICT)return[];q=q.trim();if(!q)return[];
 const n=norm(q).replace(/^(el|la|los|las) /,''),out=[];
 // DICT.e = [[word, article|"", plural|"", english, type], ...]
 for(const e of DICT.e){const w=norm(e[0]);if(w===n){out.unshift(e)}else if(out.length<8&&w.startsWith(n)&&n.length>2)out.push(e);if(out.length>=8&&norm(out[0][0])===n)break}
 if(!out.length){for(const e of DICT.e){if((' '+e[3].toLowerCase()+',').match(new RegExp('[ ,;(]'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[ ,;)]'))){out.push(e);if(out.length>=8)break}}}
 return out.slice(0,8)}
function addWord(){loadDict();let hits=[],q='',pick=null;
 const draw=()=>{const auto=dictState==='ready';
  render(`<div class="top">${back('#words')}<b style="font-size:16px">Add a word</b></div>
  <p class="small" style="margin:0">${auto?'Type a Spanish or English word. The offline dictionary fills in the article, plural and meaning.':dictState==='loading'?'Loading the dictionary…':'Enter the word yourself (the dictionary is only in the phone version).'}</p>
  ${auto?`<input id="aw" class="inp" placeholder="e.g. vereda, or 'receipt'" autocapitalize="off" autocomplete="off" value="${esc(q)}">
   <div class="list">${hits.map((e,k)=>`<button class="li" data-h="${k}"><div class="grow"><b>${e[1]?`<span class="${e[1]==='la'?'la':e[1]==='el'?'el':''}">${e[1]}</span> `:''}${esc(e[0])}</b>${e[5]?' <span class="ch"><span>ES</span></span>':''}<div class="small">${esc(e[3])}${e[2]?' · Plural: '+esc(e[2]):''}</div></div><b style="font-size:13px">Use →</b></button>`).join('')}
   ${q.length>1&&!hits.length?'<p class="small">Not found. Enter it yourself below.</p>':''}</div>`:''}
  <details ${auto&&!pick?'':'open'} class="rule"><summary>${auto?'Or enter it yourself':'Enter the word'}</summary>
   <div class="list" style="margin-top:8px">
   <label class="small">Article (nouns)<select id="ma" class="inp" style="font-size:16px;margin-top:4px"><option value="">— not a noun —</option>${['el','la'].map(a=>`<option ${pick&&pick.a===a?'selected':''}>${a}</option>`).join('')}</select></label>
   <label class="small">Spanish word<input id="mw" class="inp" style="margin-top:4px" autocapitalize="off" value="${esc(pick?pick.w:'')}"></label>
   <label class="small">Plural (nouns)<input id="mp" class="inp" style="margin-top:4px" value="${esc(pick&&pick.pl||'')}"></label>
   <label class="small">English<input id="me" class="inp" style="margin-top:4px" value="${esc(pick?pick.en:'')}"></label>
   <label class="small">Example sentence (optional, for Huecos and speaking)<input id="mx" class="inp" style="margin-top:4px;font-weight:500"></label>
   <label class="small">English of the example (optional)<input id="mxe" class="inp" style="margin-top:4px;font-weight:500"></label>
   <button class="btn gold" id="msave">Add to my words</button></div></details>`,null);
  const aw=$('#aw');if(aw){aw.focus();aw.setSelectionRange(q.length,q.length);aw.oninput=()=>{q=aw.value;hits=dictFind(q);const pos=aw.selectionStart;draw();const a2=$('#aw');a2.setSelectionRange(pos,pos)}}
  document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const e=hits[+b.dataset.h];pick={w:e[0],a:(e[1]==='el'||e[1]==='la')?e[1]:null,pl:e[2]||null,en:e[3]};draw();$('#mx').focus();toast('Filled in. Add an example if you like.')});
  $('#msave').onclick=()=>{const w=$('#mw').value.trim(),en=$('#me').value.trim();if(!w||!en){toast('Spanish word and English are needed');return}
   const a=$('#ma').value||null;let ex=$('#mx').value.trim();if(ex&&!ex.includes('**')){const re=new RegExp('('+w.slice(0,Math.max(3,w.length-2)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\S*)','i');ex=re.test(ex)?ex.replace(re,'**$1**'):''}
   saveWord({a,w,pl:$('#mp').value.trim()||null,en,ch:null,ex:ex||null,exEn:$('#mxe').value.trim(),type:a?'noun':'word'})}};
 draw()}
function saveWord(r){S.custom=S.custom||[];
 if(allW().some(x=>norm(x.w)===norm(r.w)&&(x.a||'')===(r.a||''))){toast('Already in your list');return}
 S.custom.push({id:'c'+Date.now().toString(36),custom:true,a:r.a,w:r.w,pl:r.pl,en:r.en,ch:r.ch,ex:r.ex,exEn:r.exEn,type:r.type,added:today()});save();
 toast('Added: '+(r.a?r.a+' ':'')+r.w);location.hash='words'}

/* ---------- CLOZE (word in a sentence gap) ---------- */
function clozeItem(n,head,onDone){
 const m=n.ex.match(/\*\*(.+?)\*\*/),ans=m[1],before=n.ex.slice(0,m.index).replace(/\*\*/g,''),after=n.ex.slice(m.index+m[0].length).replace(/\*\*/g,'');
 let typed='',tries=0,final=false,firstOk=false;
 const right=()=>norm(typed)===norm(ans);
 const draw=()=>{const retry=!final&&tries===1;
  render(`${head}<div class="eyebrow">Fill the gap</div>
  <div class="disp" style="font-size:24px;font-weight:600;line-height:1.35">${esc(before)}<span style="display:inline-block;min-width:90px;border-bottom:3px solid currentColor;text-align:center;color:${final?(firstOk?'var(--ok)':'var(--bad)'):'inherit'}">${final?esc(ans):'&nbsp;'}</span>${esc(after)}</div>
  <div class="small" style="font-size:15px;font-style:italic">${esc(n.exEn||'')}</div>
  <div class="small">Hint: ${esc(n.en)} · starts with <b>${esc(ans[0])}</b>${n.a?' · '+n.a+' word':''}</div>
  <input id="ci" class="inp ${final?(firstOk?'ok':'bad'):retry?'bad':''}" value="${esc(typed)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type the missing word" ${final?'readonly':''}>
  <div style="flex:1"></div>
  ${retry?'<div class="fb bad"><b>Not quite. Try again.</b></div>':''}
  ${final?`<div class="fb ${firstOk?'ok':'bad'}"><b>${firstOk?'¡Correcto!':right()?'Correct, on the second try.':'The answer is: '+esc(ans)}</b></div>`:''}
  <button class="btn" id="cgo">${final?'Siguiente →':retry?'Check again':'Check'}</button>`);
  const ci=$('#ci');ci.oninput=()=>typed=ci.value;ci.onkeydown=e=>{if(e.key==='Enter')$('#cgo').click()};if(!final)ci.focus();
  $('#cgo').onclick=()=>{if(final){onDone(firstOk);return}if(!typed.trim()){toast('Type the word');return}
   if(right()){final=true;firstOk=tries===0;activity(firstOk);if(firstOk)hit('z:'+n.id);say(n.ex);draw();return}
   if(tries===0){tries=1;activity(false);miss('z:'+n.id,(n.a?n.a+' ':'')+n.w+' in a sentence','Huecos','#cloze');draw();return}
   final=true;say(n.ex);draw()}};draw()}
function cloze(){const q=clozePool(10);let i=0,score=0;
 if(q.length<3){render(doneScreen('Learn a few words first','Sentence gaps use words you have already studied as flashcards.','#review','Study words'),'words');return}
 const step=()=>{if(i>=q.length){render(doneScreen(score+' / '+q.length,'Missed words come back next time.','#cloze','Again'),'words');return}
  clozeItem(q[i],`<div class="top">${back('#words')}<div style="flex:1"><div class="small">Huecos · words in sentences</div><div class="bar" style="margin-top:6px"><i style="width:${i/q.length*100}%"></i></div></div><b style="font-size:13px">${i+1} / ${q.length}</b></div>`,ok=>{if(ok)score++;i++;step()})};step()}

/* ---------- PAIRS (ser/estar, por/para, pretérito/imperfecto) ---------- */
const PLAB={ser:'Ser o estar',estar:'Ser o estar',por:'Por o para',para:'Por o para',pret:'Pretérito o imperfecto',imp:'Pretérito o imperfecto'};
const CASE_RULE=`<div><b>ser</b>: who/what: origin, job, character, time, where an event takes place. <b>estar</b>: where something is, how someone feels now, states (está frío, está listo).</div>
 <div style="margin-top:8px"><b>para</b>: purpose (in order to), recipient, destination, deadline. <b>por</b>: through/around, cause (gracias por), exchange/price, part of the day (por la mañana).</div>
 <div style="margin-top:8px"><b>pretérito</b>: one finished event (ayer, en 2020, una vez). <b>imperfecto</b>: habits, background, descriptions, time and age (siempre, de niño, eran las diez).</div>`;
function faelle(){const weak=Object.keys(S.mis).filter(k=>k.startsWith('f:')).map(k=>CASES[+k.slice(2)]).filter(Boolean);
 const q=[...weak,...shuffle(CASES.filter(x=>!weak.includes(x)))].slice(0,10);let i=0,score=0;
 const step=()=>{if(i>=q.length){render(doneScreen(score+' / '+q.length,'Missed ones are saved as weak spots and come back first next time.','#pares','Again'),'grammar');return}
  const e=q[i];const fake={k:'P',t:'Pares',ex:[{m:'mc',q:e.q,h:e.base,o:e.o,a:e.a,why:e.why,en:e.en,spoil:true}]};
  exerciseCore(fake,0,`<div class="top">${back('#grammar')}<div style="flex:1"><div class="small">Pares · ser/estar, por/para, pasado</div><div class="bar" style="margin-top:6px"><i style="width:${i/q.length*100}%"></i></div></div><b style="font-size:13px">${i+1} / ${q.length}</b></div>
   <details class="rule" ${i===0?'open':''}><summary>Regla</summary><div>${CASE_RULE}</div></details>`,
   ok=>{if(ok){score++;hit('f:'+e.id)}else miss('f:'+e.id,PLAB[e.cs]+': '+e.q.replace('___','…'),'Pares','#pares');i++;step()},{label:PLAB[e.cs],noRecord:true})};step()}

/* ---------- DIALOGUE (end of day, ready-made) ---------- */
function pickDialogues(){
 const ids=(S.tw&&S.tw.d===today()?S.tw.ids:[]);
 const todayW=new Set(ids.map(wordById).filter(Boolean).map(n=>n.w));
 const seenW=new Set(allW().filter(x=>S.cards[x.id]).map(n=>n.w));
 const done=S.dseen||{};
 return DIALOGUES.map((d,i)=>({i,t:d.w.filter(w=>todayW.has(w)).length,s:d.w.filter(w=>seenW.has(w)).length,last:done[i]||''}))
  .sort((a,b)=>b.t-a.t||b.s-a.s||(a.last<b.last?-1:a.last>b.last?1:0)||a.i-b.i)}
function dialog(idx){
 const order=pickDialogues();
 let di=idx!=null?idx:(S.dlg&&S.dlg.d===today()?S.dlg.i:order[0].i);
 S.dlg={d:today(),i:di};S.dseen=S.dseen||{};S.dseen[di]=today();save();
 const data=DIALOGUES[di];let showEn={},ans={};
 const ids=(S.tw&&S.tw.d===today()?S.tw.ids:[]);const todayW=new Set(ids.map(wordById).filter(Boolean).map(n=>n.w));
 const draw=()=>{
  const nm=w=>esc(w==='b'?data.b:data.a);
  const hitWords=data.w.filter(w=>todayW.has(w));
  render(`<div class="top">${back('#home')}<b style="font-size:16px;flex:1">Diálogo del día</b><button class="btn soft" id="new" style="min-height:40px;font-size:13px">Another one</button></div>
  <div><h1 style="font-size:26px">${esc(data.t)}</h1><div class="small">${esc(data.s)}</div>
   <div class="small" style="margin-top:4px">${hitWords.length?`Uses ${hitWords.length} of today's words.`:'Study some words first to get a dialogue with your words of the day.'}</div></div>
  <div class="chips">${data.w.map(w=>{const n=allW().find(x=>x.w===w);return `<span class="chip" style="${todayW.has(w)?'background:#FFC93C;color:#14171A':'background:var(--card);color:var(--ink);border:1px solid var(--line)'}">${esc((n&&n.a?n.a+' ':'')+w)}</span>`}).join('')}</div>
  <button class="btn" id="playall">${ICON.speak} Play the dialogue</button>
  <div class="list">${data.lines.map((l,k)=>`<div class="card" style="padding:12px 14px;${l.who==='b'?'margin-left:28px;background:var(--bg)':'margin-right:28px'}">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:13px;color:${l.who==='b'?'var(--das)':'var(--der)'}">${nm(l.who)}${l.who==='b'?' (you)':''}</b><span style="display:flex;gap:2px"><button class="speak" data-pl="${k}" aria-label="Play line" style="width:36px;height:36px;background:transparent">${ICON.speak}</button><button class="speak" data-en="${k}" aria-label="Show English" style="width:36px;height:36px;background:transparent;font-size:11px;font-weight:700">EN</button></span></div>
   <div style="font-size:16px;line-height:1.45">${bold(l.de)}</div>${showEn[k]?`<div class="small" style="font-style:italic">${esc(l.en)}</div>`:''}
   ${l.who==='b'?`<div class="spk" id="sk${k}"></div>`:''}</div>`).join('')}</div>
  <p class="small" style="margin:0">Speaking: you are <b>${nm('b')}</b>. Tap "Say it" under your lines.</p>
  <b style="font-size:15px">Preguntas</b>
  ${data.questions.map((q,k)=>`<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>${esc(q.q)}</b><div class="opts one">${q.o.map(o=>`<button class="opt ${ans[k]?(o===q.a?(ans[k]===o?'ok':'show'):(ans[k]===o?'bad':'')):''}" data-q="${k}" data-o="${esc(o)}" ${ans[k]?'disabled':''}>${esc(o)}</button>`).join('')}</div></div>`).join('')}
  <details class="card"><summary style="cursor:pointer;font-weight:600;min-height:32px">All dialogues (${DIALOGUES.length})</summary><div class="list" style="margin-top:8px">${DIALOGUES.map((d,i)=>`<a class="li" href="#dialog-${i}" style="${i===di?'border:2px solid var(--gold)':''}"><div class="grow"><b style="font-size:14px">${esc(d.t)}</b><div class="small">${esc(d.w.slice(0,5).join(', '))}…</div></div>${(S.dseen||{})[i]?'<span class="small">✓</span>':''}</a>`).join('')}</div></details>
  <a class="btn soft" href="#home">Done for today</a>`,null);
  document.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>say(data.lines[+b.dataset.pl].de));
  document.querySelectorAll('[data-en]').forEach(b=>b.onclick=()=>{showEn[b.dataset.en]=!showEn[b.dataset.en];draw()});
  document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=+b.dataset.q;ans[k]=b.dataset.o;activity(ans[k]===data.questions[k].a);draw()});
  data.lines.forEach((l,k)=>{if(l.who==='b')speakCheck($('#sk'+k),l.de)});
  $('#playall').onclick=()=>playLines(data.lines.map(l=>({text:l.de.replace(/\*\*/g,''),who:l.who})));
  $('#new').onclick=()=>{const o=pickDialogues().map(x=>x.i);const next=o[(o.indexOf(di)+1)%o.length];location.hash='dialog-'+next}};
 draw()}
function playLines(lines){stopAll();
 if(!hasAudio()&&tts){tts.speak(lines.map(l=>({text:l.text,voice:l.who==='b'?'airy':'rounded',language:'es'})),{rate:S.set.slow?.75:1}).catch(()=>{});return}
 let k=0;const nx=()=>{if(k>=lines.length)return;const l=lines[k++];playOne(l.text,nx,l.who)};try{speechSynthesis.cancel()}catch(e){}nx()}

/* ---------- PROGRESS ---------- */
function progress(){
 const known=Object.values(S.cards).filter(c=>c.iv>=1).length,acc=S.tot?Math.round(S.cor/S.tot*100):0;
 const weak=Object.entries(S.mis).sort((a,b)=>b[1].n-a[1].n).slice(0,5);
 const cur=bookKap();
 render(`<h1 style="font-size:28px">Progreso</h1>
 <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><div class="n">${streak()}</div><div class="small">day streak</div></div><div><div class="n">${S.tot?acc+'%':'–'}</div><div class="small">accuracy</div></div><div><div class="n">${known}<span class="small"> / ${allW().length}</span></div><div class="small">words known</div></div><div><div class="n">${VERBS.filter(v=>verbKnown(v,'pr')).length}<span class="small"> / ${VERBS.length}</span></div><div class="small">verbs known (presente)</div></div></div>
 <div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:15px">Units A1–B1</b><a href="#book" class="small" style="color:var(--ink);font-weight:600">You're on Unidad ${bookKap()} · change</a></div>
 ${SECTIONS.map(([name,a,b])=>`<div><div class="small" style="margin-bottom:6px">${name} · Unidad ${a}–${b}</div><div class="kgrid">${Array.from({length:Math.min(b,a+15)-a+1},(_,j)=>a+j).map(k=>{const has=CHAPTERS.some(c=>c.k===k);const cls=chapDone(k)?'done':k===cur?'cur':has?'open':'';return has?`<a class="k ${cls}" href="#grammar-${k}" style="text-decoration:none" aria-label="Unidad ${k}">${k}</a>`:`<span class="k" aria-label="Unidad ${k}, not added yet">${k}</span>`}).join('')}${b-a>15?`<span class="k" style="grid-column:span 2;aspect-ratio:auto">…${b}</span>`:''}</div></div>`).join('')}
 <div class="small">Black = done · gold = where you are · outlined = ready to practise · grey = not added yet</div></div>
 <div class="list"><b style="font-size:15px">Weak spots</b>${weak.length?weak.map(([k,m])=>`<a class="li" href="${m.link}"><div class="grow"><b style="font-size:14px">${esc(m.label)}</b><div class="small">${esc(m.kind)} · ${m.n} mistake${m.n>1?'s':''}</div></div><b style="font-size:13px">Practise →</b></a>`).join(''):'<p class="small" style="margin:0">No weak spots yet. Mistakes show up here.</p>'}</div>
 <div class="card"><b style="font-size:15px">Settings</b>
  <label class="toggle"><span>Play audio automatically on cards</span><input type="checkbox" id="sa" ${S.set.auto?'checked':''}></label>
  <label class="toggle"><span>Slower speech</span><input type="checkbox" id="ss" ${S.set.slow?'checked':''}></label>
  <div class="small">Voice in use: ${esc(voiceName())}</div>
  <label class="toggle"><span>Daily reminder at</span><input type="time" id="rt" value="${esc(S.set.rtime||'19:00')}" style="width:auto;min-height:40px;border:1px solid var(--line);border-radius:10px;padding:0 8px;background:var(--bg)"></label>
  <div class="row"><a class="btn soft" id="rg" target="_blank" rel="noopener" style="min-height:44px;font-size:14px">Add to Google Calendar</a><button class="btn soft" id="ri" style="min-height:44px;font-size:14px">.ics file</button></div>
  <div class="small" style="margin-top:4px">Your calendar app then reminds you every day.</div>
  ${installBtn()}
 </div>
 <div class="card"><b style="font-size:15px">Sync</b>${syncCard()}
  <details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600;font-size:14px;min-height:32px">Backup / restore</summary>
   <textarea id="bk" aria-label="Backup data">${esc(JSON.stringify(S))}</textarea>
   <div class="row" style="margin-top:8px"><button class="btn soft" id="cp" style="min-height:44px;font-size:14px">Copy</button><button class="btn soft" id="rs" style="min-height:44px;font-size:14px">Restore from text</button><button class="btn soft" id="rz" style="min-height:44px;font-size:14px;color:var(--bad)">Reset</button></div></details>
 </div>
 <p class="small" style="margin:0;font-size:12px">Pictures: OpenMoji (CC BY-SA 4.0). Dictionary: Wiktionary data (CC BY-SA 4.0). Exercises, sentences and dialogues written for this app, in Latin American Spanish.</p>`,'progress');
 const rl=()=>{const L=reminderLinks(S.set.rtime);$('#rg').href=L.g;return L};rl();
 $('#rt').onchange=e=>{S.set.rtime=e.target.value;save();rl()};
 $('#ri').onclick=()=>{const L=rl();try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.ics],{type:'text/calendar'}));a.download='sigue-reminder.ics';document.body.appendChild(a);a.click();a.remove()}catch(e){toast('Download not possible here; use Google Calendar')}};
 bindInstall();bindSync();
 $('#sa').onchange=e=>{S.set.auto=e.target.checked;save()};$('#ss').onchange=e=>{S.set.slow=e.target.checked;save()};
 $('#cp').onclick=()=>{navigator.clipboard.writeText(JSON.stringify(S)).then(()=>toast('Copied'),()=>toast('Select the text and copy it'))};
 $('#rs').onclick=()=>{try{S=Object.assign(fresh(),JSON.parse($('#bk').value));save();toast('Restored');progress()}catch(e){toast('That text is not a valid backup')}};
 let armed=false;$('#rz').onclick=e=>{if(!armed){armed=true;e.target.textContent='Tap again to reset';return}S=fresh();save();toast('Progress reset');progress()}}

/* ---------- SESSION ---------- */
function session(){
 const p=plan(),steps=[];
 p.cards.forEach(n=>steps.push({t:'c',n}));
 p.art.forEach(n=>steps.push({t:'a',n}));
 p.cz.forEach(n=>steps.push({t:'z',n}));
 p.vb.forEach(x=>steps.push({t:'v',i:x.i,tt:x.t}));
 p.g.forEach(x=>steps.push({t:'g',c:x.c,i:x.i}));
 let i=0;const total=steps.length;
 const head=lab=>`<div class="top">${back('#home','End session')}<div style="flex:1"><div class="small">Today's session · ${lab}</div><div class="bar" style="margin-top:6px"><i style="width:${i/total*100}%"></i></div></div><b style="font-size:13px">${i+1} / ${total}</b></div>`;
 const next=()=>{i++;step()};
 const step=()=>{if(i>=total){render(doneScreen('¡Listo!','Session complete. Your streak is '+streak()+' '+(streak()===1?'day':'days')+'. Tonight: read today\'s words in a short dialogue.','#dialog','Diálogo del día →'),'home');return}
  const s=steps[i];
  if(s.t==='a')artikelItem(s.n,head('el / la'),next);
  else if(s.t==='z')clozeItem(s.n,head('Huecos'),next);
  else if(s.t==='c')flashcard(s.n,{reverse:isReverse(s.n),nav:null,head:head('Palabras'),onDone:next});
  else if(s.t==='v')verbItem(s.i,s.tt,{session:true,head:head('Verbos'),onDone:next});
  else exercise(s.c,s.i,head('Unidad '+s.c.k+' '+s.c.t)+`<details class="rule"><summary>Regla</summary><div>${s.c.rule}</div></details>`,next)};
 step()}

/* ---------- SYNC (Supabase, optional) ---------- */
let sb=null,sbUser=null,syncTimer=null,syncState='';
const SYNC_TABLE='progress_es'; // own table, so the German app (Weiter) and this app can share one Supabase project
const syncOn=()=>typeof CONFIG!=='undefined'&&CONFIG.supabaseUrl&&CONFIG.supabaseAnonKey;
async function sbInit(){if(sb||!syncOn())return sb;
 try{const m=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  sb=m.createClient(CONFIG.supabaseUrl,CONFIG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'sigue-auth'}});
  const {data}=await sb.auth.getSession();sbUser=data.session?data.session.user:null;
  sb.auth.onAuthStateChange((_e,sess)=>{sbUser=sess?sess.user:null})}catch(e){syncState='Could not load sync (offline?)'}
 return sb}
function scheduleSync(){if(!sbUser)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncNow(),15000)}
function mergeState(a,b){const o=JSON.parse(JSON.stringify(a));
 const newer=(b.mod||0)>(a.mod||0)?b:a;
 o.cards={...b.cards};for(const[k,v]of Object.entries(a.cards||{})){const w=o.cards[k];if(!w||v.reps>w.reps||(v.reps===w.reps&&(v.due||0)>(w.due||0)))o.cards[k]=v}
 o.chap={};for(const src of[b.chap||{},a.chap||{}])for(const[k,v]of Object.entries(src)){o.chap[k]=o.chap[k]||{};for(const[i,t]of Object.entries(v))if(t)o.chap[k][i]=true}
 o.mis={...(b.mis||{})};for(const[k,v]of Object.entries(a.mis||{})){const w=o.mis[k];if(!w||(v.t||0)>(w.t||0))o.mis[k]=v}
 o.days=[...new Set([...(a.days||[]),...(b.days||[])])].sort();
 o.tot=Math.max(a.tot||0,b.tot||0);o.cor=Math.max(a.cor||0,b.cor||0);
 o.deleted=[...new Set([...(a.deleted||[]),...(b.deleted||[])])];
 const cu={};for(const x of[...(b.custom||[]),...(a.custom||[])])cu[x.id]=x;o.custom=Object.values(cu).filter(x=>!o.deleted.includes(x.id));
 o.deleted.forEach(id=>{delete o.cards[id]});
 o.vb={...(b.vb||{})};for(const[k,v]of Object.entries(a.vb||{})){const w=o.vb[k];if(!w||(v.iv||0)>(w.iv||0)||((v.iv||0)===(w.iv||0)&&(v.due||0)>(w.due||0)))o.vb[k]=v}
 o.book=newer.book||a.book||b.book;
 if(a.tw&&b.tw&&a.tw.d===b.tw.d)o.tw={d:a.tw.d,ids:[...new Set([...a.tw.ids,...b.tw.ids])]};else o.tw=(a.tw&&b.tw?(a.tw.d>b.tw.d?a.tw:b.tw):(a.tw||b.tw));
 if(a.newToday&&b.newToday&&a.newToday.d===b.newToday.d)o.newToday={d:a.newToday.d,n:Math.max(a.newToday.n,b.newToday.n)};
 o.dseen={...(b.dseen||{}),...(a.dseen||{})};
 o.set=a.set;o.mod=Math.max(a.mod||0,b.mod||0);return o}
async function syncNow(manual){if(!sbUser){if(manual)toast('Sign in first');return}
 syncState='Syncing…';refreshSyncUI();
 try{const {data,error}=await sb.from(SYNC_TABLE).select('data,updated_at').eq('user_id',sbUser.id).maybeSingle();if(error)throw error;
  if(data&&data.data)S=Object.assign(fresh(),mergeState(S,data.data));
  const {error:e2}=await sb.from(SYNC_TABLE).upsert({user_id:sbUser.id,data:S,updated_at:new Date().toISOString()});if(e2)throw e2;
  S.synced=Date.now();save(true);syncState='Synced '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});if(manual)toast('Synced');
  if(['#home','#progress',''].includes(location.hash))route()}
 catch(e){syncState='Sync failed: '+(e.message||'offline?')}
 refreshSyncUI()}
function refreshSyncUI(){const el=$('#syncst');if(el)el.textContent=syncState}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&sbUser){clearTimeout(syncTimer);syncNow()}});
function syncCard(){
 if(!syncOn())return `<div class="small">Sync is not set up yet: progress stays on this device. (Setup: README, step 3.)</div>`;
 if(!sbUser)return `<div class="list" style="gap:8px"><div class="small">Sign in to sync phone and laptop. You get a 6-digit code by email.</div>
  <input id="sem" class="inp" type="email" placeholder="your email" autocomplete="email" style="font-weight:500">
  <div class="row"><button class="btn soft" id="scode" style="min-height:44px;font-size:14px">Send code</button></div>
  <input id="sotp" class="inp" inputmode="numeric" placeholder="6-digit code" style="font-weight:500">
  <button class="btn" id="sin" style="min-height:44px;font-size:14px">Sign in</button><div class="small" id="syncst">${esc(syncState)}</div></div>`;
 return `<div class="small">Signed in as <b>${esc(sbUser.email||'')}</b>. Syncs automatically.</div><div class="small" id="syncst">${esc(syncState)}</div>
  <div class="row" style="margin-top:6px"><button class="btn soft" id="snow" style="min-height:44px;font-size:14px">Sync now</button><button class="btn soft" id="sout" style="min-height:44px;font-size:14px">Sign out</button></div>`}
function bindSync(){const sc=$('#scode');if(sc)sc.onclick=async()=>{const em=$('#sem').value.trim();if(!em){toast('Enter your email');return}
  try{await sbInit();const {error}=await sb.auth.signInWithOtp({email:em,options:{shouldCreateUser:true}});if(error)throw error;toast('Code sent. Check your email.');S.syncEmail=em;save(true)}catch(e){toast('Could not send: '+(e.message||'error'))}};
 const si=$('#sin');if(si)si.onclick=async()=>{const em=($('#sem').value||S.syncEmail||'').trim(),tok=$('#sotp').value.trim();if(!em||!tok){toast('Email and code needed');return}
  try{await sbInit();const {data,error}=await sb.auth.verifyOtp({email:em,token:tok,type:'email'});if(error)throw error;sbUser=data.user;toast('Signed in');await syncNow(true);progress()}catch(e){toast('Sign-in failed: '+(e.message||'error'))}};
 const em=$('#sem');if(em&&S.syncEmail)em.value=S.syncEmail;
 const sn=$('#snow');if(sn)sn.onclick=()=>syncNow(true);
 const so=$('#sout');if(so)so.onclick=async()=>{try{await sb.auth.signOut()}catch(e){}sbUser=null;progress()}}

/* ---------- INSTALL + REMINDER ---------- */
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(['#home',''].includes(location.hash))home()});
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>{try{return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
function installBtn(){if(installEvt)return `<button class="btn gold" id="inst" style="width:100%">Install the app on this phone</button>`;
 if(isIOS&&!standalone()&&!S.iosHint)return `<div class="card" style="border:2px solid var(--gold);display:flex;flex-direction:column;gap:6px"><b>Install on your iPhone</b><div class="small">In Safari, tap the <b>Share</b> button (square with an arrow), then <b>Add to Home Screen</b>. The app then opens full-screen and works offline.</div><button class="btn soft" id="iosok" style="min-height:40px;font-size:13px">Got it</button></div>`;
 return ''}
function bindInstall(){const ok=$('#iosok');if(ok)ok.onclick=()=>{S.iosHint=1;save(true);route()};const b=$('#inst');if(b)b.onclick=async()=>{try{installEvt.prompt();await installEvt.userChoice}catch(e){}installEvt=null;route()}}
function reminderLinks(time){const [hh,mm]=(time||'19:00').split(':');const d=new Date();d.setDate(d.getDate()+1);
 const ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
 const t1=hh.padStart(2,'0')+mm.padStart(2,'0')+'00',end=new Date(2000,0,1,+hh,+mm+15),t2=String(end.getHours()).padStart(2,'0')+String(end.getMinutes()).padStart(2,'0')+'00';
 const url=new URL(location.href.split('#')[0]);
 const g='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Sigue – practicar español (15 min)')+'&details='+encodeURIComponent('Today\'s session: '+url.href+'#session')+'&dates='+ymd+'T'+t1+'/'+ymd+'T'+t2+'&ctz=Europe/Zurich&recur='+encodeURIComponent('RRULE:FREQ=DAILY');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sigue//ES','BEGIN:VEVENT','UID:sigue-daily@app','DTSTAMP:'+ymd+'T000000Z','DTSTART;TZID=Europe/Zurich:'+ymd+'T'+t1,'DTEND;TZID=Europe/Zurich:'+ymd+'T'+t2,'RRULE:FREQ=DAILY','SUMMARY:Sigue – practicar español (15 min)','DESCRIPTION:'+url.href+'#session','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:¡Hora de practicar español!','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 return {g,ics}}

/* ---------- ROUTER ---------- */
function route(){const h=location.hash.slice(1)||'home';let m;
 if(h==='home')home();else if(h==='words')words();else if(h==='review')review();else if(h==='artikel')artikel();
 else if(h==='grammar')grammar();else if(m=h.match(/^grammar-(\d+)$/))chapter(+m[1]);
 else if(h==='verbs')verbs();else if(m=h.match(/^verb-(\d+)$/))verb(+m[1]);
 else if(h==='progress')progress();else if(h==='book')book();else if(h==='add')addWord();else if(h==='cloze')cloze();else if(h==='pares'||h==='faelle')faelle();else if(h==='dialog')dialog();else if(m=h.match(/^dialog-(\d+)$/))dialog(+m[1]);else if(h==='session')session();else home()}
window.addEventListener('hashchange',route);route();
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude\.ai|claudeusercontent/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
if(syncOn())sbInit().then(()=>{if(sbUser)syncNow()});
