/* 살람해 (Salamhae) — 아랍어로 배우는 한국어 / تعلّم الكورية بالعربية
   구조는 홍글리쉬를 바탕으로 새로 정리. 서버(Firebase)는 홍글리쉬와 완전히 분리. */
(()=>{
'use strict';
const SH=window.SH,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const APP_KO='살람해',APP_EN='Salamhae',APP_AR='سلامهي'; // 아랍어 표기는 원어민 확인 필요
const LS='salamhae-state',INT=[1,3,7,14,30],PARTS=['w','r','s','k','a'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LANGS=[['ar','العربية','Arabic'],['ar_en','العربية (English)','Arabic (English)'],['en','English','English'],['en_ar','English (العربية)','English (Arabic)']];
const LG=()=>window.__SH_LANG||'ar_en';
const enMain=()=>LG()[0]==='e';
const subOf=()=>({ar_en:'en',en_ar:'ar'})[LG()]||'';
const prim=(ar,en)=>enMain()?(en||ar):(ar||en);
const X=(ar,en)=>{const m=prim(ar,en),sb=subOf(),o=sb==='en'?en:sb==='ar'?ar:'';return `${m}${o&&o!==m?` <span class="en" dir="${sb==='en'?'ltr':'rtl'}">${o}</span>`:''}`};
const M=(ar,en)=>X(esc(ar),esc(en));
const KO=(t,c='')=>`<span class="kr ${c}" dir="ltr" lang="ko">${esc(t)}</span>`;
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const toN=s=>{const[a,b,c]=s.split('-').map(Number);return Math.round(Date.UTC(a,b-1,c)/864e5)};
const fromN=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())};
const addD=(s,k)=>fromN(toN(s)+k);
const weekStart=s=>{const n=toN(s),dow=(new Date(n*864e5).getUTCDay()+6)%7;return fromN(n-dow)}; // 월요일 시작
const shuf=(a,R=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const CA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',genCode=n=>{const a=new Uint32Array(n);crypto.getRandomValues(a);return Array.from(a,x=>CA[x%32]).join('')};
const normCode=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const fmtCode=c=>c?c.slice(0,5)+'-'+c.slice(5):'';
const LVN={0:['الهانغول','Hangul'],1:['مبتدئ','Beginner'],2:['متوسط','Intermediate'],3:['متقدّم','Advanced']};
const lvName=l=>X(LVN[l][0],LVN[l][1]);
const AR_NUM=n=>String(n);

/* ---------- 상태 ---------- */
const blank=()=>({nick:'',level:-1,cnt:{0:0,1:0,2:0,3:0},days:{},srs:{},star:{},gw:{},tests:[],lang:'',en:true,pr:null,code:'',groups:[],gb:{wk:'',best:0},chals:[],guided:false,lgd:[],updated:0});
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S=Object.assign(blank(),lsGet(LS)||{});
if(!S.lang&&S.nick&&S.guided)S.lang=S.en===false?'ar':'ar_en';
let FB=null,ready=false,saveT=null,T=null,G=null,RM=null,TP=null;
const K={open:null,rv:false,ri:0,ob:{st:0},pop:null,rk:{scope:'all',g:'',tab:'s'},wf:'all',wopen:null,set:false,pend:null};
const NET={board:null,boardAt:0,league:null,leagueAt:0,groups:{},chals:{},chalAt:0,pokes:[],rooms:[],roomsUn:null,gch:{},gchAt:{}};

function toast(m){const t=$('#toast');t.innerHTML=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2800)}
function save(){S.updated=Date.now();lsSet(LS,S);if(!FB||!S.code)return;clearTimeout(saveT);saveT=setTimeout(flushSave,2500)}
function flushSave(){if(!FB||!S.code)return;clearTimeout(saveT);saveT=null;const body=JSON.parse(JSON.stringify(S));const{fs,db}=FB;fs.setDoc(fs.doc(db,'accounts',S.code),{pid:FB.pid,state:body,updated:body.updated}).catch(()=>toast(X('تحقّق من اتصال الإنترنت. سجلّك محفوظ على هذا الجهاز.','Check your connection. Your progress is saved on this device.')))}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushSave()});
window.addEventListener('pagehide',flushSave);

/* ---------- 콘텐츠 접근 ---------- */
const HGW=[];SH.HG0.forEach((d,di)=>d.words.forEach((w,j)=>HGW.push({id:'0-'+(di*5+j),ko:w[0],rom:w[1],arp:w[2],ar:w[3],en:w[4],lv:0,day:di})));
function getW(id){id=String(id);if(id[0]==='g'){const[l,i]=id.slice(1).split('-').map(Number);const g=SH.GX[l]&&SH.GX[l][i];return g?{id,ko:g[0],ar:g[1],en:g[2],lv:l}:null}
 const[l,i]=id.split('-').map(Number);if(l===0)return HGW[i]||null;const w=SH.W[l]&&SH.W[l][i];return w?{id,ko:w[0],rom:w[1],arp:w[2],ar:w[3],en:w[4],ex:w[5],exa:w[6],exe:w[7],lv:l}:null}
function pool(l){if(l<=0)return HGW.map(w=>w.id).concat(SH.GX[1].map((_,i)=>'g1-'+i));return SH.W[l].map((_,i)=>l+'-'+i).concat(SH.GX[l].map((_,i)=>'g'+l+'-'+i))}
const prOn=()=>S.pr===null?S.level<=1:!!S.pr;

/* ---------- 하루 계획 ---------- */
function plan(){const t=today();let d=S.days[t];if(d&&d.lv!==S.level&&!Object.keys(d.p).length)d=null;
 if(!d){d=S.days[t]={lv:S.level,n:(S.cnt[S.level]||0)%10,p:{},x:{}};lsSet(LS,S)}d.x=d.x||{};return d}
const isDone=dt=>{const d=S.days[dt];return !!(d&&d.c)};
function dayPts(d){return d?Object.keys(d.p||{}).length*10+(d.c?10:0):0}
function weekPts(){const ws=weekStart(today());let s=0;for(let k=0;k<7;k++)s+=dayPts(S.days[addD(ws,k)]);return s}
function streak(){const t=today();let c=0,k=isDone(t)?0:1;for(;k<800;k++){if(isDone(addD(t,-k)))c++;else break}return c}
function totalDays(){return Object.values(S.days).filter(d=>d.c).length}
function partDone(k){const t=today(),d=plan();if(d.p[k])return;d.p[k]=1;
 if(PARTS.every(p=>d.p[p])&&!d.c){d.c=1;S.cnt[d.lv]=(S.cnt[d.lv]||0)+1;K.cele=true;
  if(d.lv===0&&S.cnt[0]>=10){S.level=1;K.lvup=1}}
 else{const i=PARTS.indexOf(k);K.open=PARTS.find(p=>!d.p[p])||null}
 save();pushBoard();render()}
// SRS
function srsAdd(id,know){const t=today(),o=S.srs[id];if(o&&o.at===t&&o.first)return;S.srs[id]={st:know?1:0,due:addD(t,know?INT[1]:INT[0]),at:t,first:1,n:(o&&o.n||0)+1}}
function srsReview(id,know){const t=today(),o=S.srs[id]||{st:0};const st=know?Math.min(o.st+1,INT.length-1):0;S.srs[id]={st,due:addD(t,INT[st]),at:t,n:(o.n||0)+1}}
function reviewList(d){if(d.x.rl)return d.x.rl;const t=today(),todayIds=new Set(todayWordIds(d));
 let L=Object.entries(S.srs).filter(([id,v])=>v.due<=t&&!todayIds.has(id)&&getW(id)).sort((a,b)=>a[1].due<b[1].due?-1:1).map(x=>x[0]);
 for(const id of Object.keys(S.star))if(L.length<10&&!L.includes(id)&&!todayIds.has(id)&&getW(id))L.push(id);
 d.x.rl=L.slice(0,10);return d.x.rl}
function todayWordIds(d){if(d.lv===0)return SH.HG0[d.n].words.map((_,j)=>'0-'+(d.n*5+j));return[0,1,2,3,4].map(j=>d.lv+'-'+(d.n*5+j))}

/* ---------- 음성 ---------- */
let voice=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices();voice=vs.find(v=>/^ko[-_]KR/i.test(v.lang)&&/google|yuna|sora|heami|sunhi/i.test(v.name))||vs.find(v=>/^ko/i.test(v.lang))||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function say(text,rate){try{const ss=window.speechSynthesis;if(!ss){toast(X('هذا المتصفح لا يدعم النطق. جرّب كروم أو سفاري.','This browser cannot speak. Try Chrome or Safari.'));return}
 if(!voice)pickVoice();if(!voice&&!say.warned){say.warned=1;toast(X('لم نجد صوتًا كوريًا في جهازك. ثبّت «اللغة الكورية» في إعدادات الجهاز لسماع النطق.','No Korean voice found. Add Korean in your device language/speech settings.'))}
 ss.cancel();const u=new SpeechSynthesisUtterance(String(text).replace(/ㅋㅋ/g,'크크').replace(/ㅠㅠ/g,''));u.lang='ko-KR';if(voice)u.voice=voice;u.rate=rate||(S.level<=1?.8:.95);ss.speak(u)}catch(e){}}
const sayB=(t,cls='')=>`<button class="ib say ${cls}" data-a="say" data-t="${esc(t)}" aria-label="استمع">${IC.say}</button>`;
const IC={say:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" stroke-linejoin="round"/></svg>',
 gear:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'};
const NAV={today:'<path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4"/>',words:'<path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6 7.1 19.2 8 13.7 4 9.8 9.5 9z"/>',test:'<path d="M9 4h6l1 2h3v15H5V6h3zM9 12l2 2 4-4"/>',play:'<path d="M6 9h12a3 3 0 0 1 3 3v3a3 3 0 0 1-5.2 2L14 15h-4l-1.8 2A3 3 0 0 1 3 15v-3a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3M15.5 12h.01M17.5 14h.01"/>',rank:'<path d="M6 20V10M12 20V4M18 20v-7"/>'};
const TABS=[['today','اليوم','Today'],['words','كلماتي','Words'],['test','اختبار','Test'],['play','العب','Play'],['rank','الترتيب','Rank']];

/* ---------- 한글 조합 ---------- */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const isSyl=c=>{const k=c.charCodeAt(0);return k>=0xAC00&&k<=0xD7A3};
const dec=c=>{const k=c.charCodeAt(0)-0xAC00;return[CHO[Math.floor(k/588)],JUNG[Math.floor(k%588/28)],JONG[k%28]]};
const com=(a,b,c='')=>{const i=CHO.indexOf(a),j=JUNG.indexOf(b),k=JONG.indexOf(c);if(i<0||j<0||k<0)return'';return String.fromCharCode(0xAC00+i*588+j*28+k)};
const SAYX={'ㄴ받침':'안','ㅁ받침':'암','ㅇ받침':'앙','ㄹ받침':'알','ㄱ받침':'악','ㄷ받침':'앋','ㅂ받침':'압','대표음':'악, 앋, 압','ㅅ받침':'옷','ㅈ·ㅊ받침':'낮, 꽃','연음':'한국어','ㄱㅋㄲ':'가, 카, 까'};
const letterSay=c=>SAYX[c]||(JUNG.includes(c)?com('ㅇ',c):CHO.includes(c)?com(c,'ㅏ'):c);
const CONF=[['ㄱ','ㅋ','ㄲ'],['ㄷ','ㅌ','ㄸ'],['ㅂ','ㅍ','ㅃ'],['ㅈ','ㅊ','ㅉ'],['ㅅ','ㅆ'],['ㄴ','ㅁ','ㄹ'],['ㅇ','ㅎ'],['ㅓ','ㅗ','ㅜ','ㅡ'],['ㅏ','ㅓ'],['ㅐ','ㅔ'],['ㅕ','ㅛ','ㅠ'],['ㅣ','ㅢ','ㅟ'],['ㅘ','ㅝ']];
function sylDistract(s,R){if(!isSyl(s))return[];const[a,b,c]=dec(s),out=new Set();
 CONF.forEach(g=>{if(g.includes(a))g.forEach(x=>x!==a&&out.add(com(x,b,c)));if(g.includes(b))g.forEach(x=>x!==b&&out.add(com(a,x,c)))});
 if(c){out.add(com(a,b,''));['ㄴ','ㅁ','ㅇ','ㄹ','ㄱ','ㅂ'].forEach(x=>x!==c&&out.add(com(a,b,x)))}
 while(out.size<6){out.add(com(CHO[Math.floor(R()*19)],b,c))}out.delete(s);out.delete('');return shuf([...out],R)}

/* ---------- 공통 조각 ---------- */
function ck(on){return on?`<span class="ck y">✓ ${X('تمّ','done')}</span>`:''}
function starBtn(id){const on=!!S.star[id];return `<button class="ib st${on?' on':''}" data-a="star" data-id="${esc(id)}" aria-label="نجمة">${IC.star}</button>`}
function prLine(w){if(!w.rom&&!w.arp)return'';return `<div class="pr">${LG()==='en'||!w.arp?'':`<span dir="rtl">${esc(w.arp)}</span> · `}<span dir="ltr">${esc(w.rom||'')}</span></div>`}
function chipsSeeded(arr,seed){return shuf(arr.map((t,i)=>({t,i})),rng(seed))}
const tok=s=>String(s).replace(/[.,!?~…]/g,' ').split(/\s+/).filter(Boolean);
const normK=s=>tok(s).join(' ');

/* ---------- 헤더·탭 ---------- */
function header(){const d=S.level>=0?plan():null,st=streak();
 const lab=S.level===0?[['حروف','Letters'],['استمع','Listen'],['ركّب','Build'],['اقرأ','Read'],['راجع','Review']]:[['كلمات','Words'],['مراجعة','Review'],['جُمل','Sentences'],['ركّب','Build'],['حوار','Dialogue']];
 return `<header class="top"><div class="wrap"><div class="hrow"><div class="grow"><div class="brand"><span dir="ltr" lang="ko">${APP_KO}</span> · ${APP_AR}</div><div class="hi">${X('أهلًا','Hi')}<b>${esc(S.nick)}</b></div><span class="lv">${lvName(S.level)}</span></div>
 <div class="big" dir="ltr">${st}<small>${X('أيام متتالية','day streak')}</small></div><button class="ib gear" data-a="guide" aria-label="?">❓</button><a class="ib gear" href="#set" aria-label="الإعدادات">${IC.gear}</a></div>
 ${d?`<div class="track">${PARTS.map((p,i)=>`<div class="seg${d.p[p]?' on':''}"><i>${d.p[p]?'✓':i+1}</i>${prim(lab[i][0],lab[i][1])}</div>`).join('')}</div>`:''}</div></header>`}
function tabs(v){return `<nav class="tabs" aria-label="القائمة"><div class="wrap tabin">${TABS.map(([k,a,e])=>`<a href="#${k}" class="${v===k?'on':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${NAV[k]}</svg><span>${prim(a,e)}</span></a>`).join('')}</div></nav>`}

/* ---------- 오늘 ---------- */
function sec(k,title,sub,body,done){const open=K.open===k;return `<section class="part${open?' open':''}${done?' done':''}"><button class="phead" data-a="open" data-k="${k}"><span class="pnum">${done?'✓':PARTS.indexOf(k)+1}</span><span class="grow"><b>${title}</b><small>${sub}</small></span><span class="chev">${open?'▴':'▾'}</span></button>${open?`<div class="pbody">${body}</div>`:''}</section>`}
function vToday(){const d=plan();if(K.open===undefined||K.open===null&&!d.c)K.open=PARTS.find(p=>!d.p[p])||null;
 let h=pokeBar()+chalBar()+groupLine();
 if(d.c)h+=`<div class="card win"><b>🎉 ${X('أكملت درس اليوم!','You finished today!')}</b><p class="note">${X('عد غدًا للحفاظ على سلسلة الأيام. يمكنك اللعب أو المراجعة الآن.','Come back tomorrow to keep your streak. You can play or review now.')}</p><div class="row"><a class="btn" href="#play">${X('العب','Play')}</a><a class="btn ghost" href="#rank">${X('الترتيب','Rank')}</a></div></div>`;
 const topic=d.lv===0?SH.HG0[d.n].t:SH.TOPIC[d.lv][d.n];
 h+=`<div class="dayhd"><span class="daypill">${X('اليوم','Day')} <b dir="ltr">${d.n+1}/10</b></span><b>${M(topic[0],topic[1])}</b></div>`;
 h+=d.lv===0?today0(d):today1(d);
 if(S.cnt[d.lv]>=10&&d.lv>0)h+=`<p class="note center">${X('أنهيت المحتوى العشرة أيام؛ سنعيده للمراجعة حتى نضيف دروسًا جديدة قريبًا.','You finished all 10 days; lessons repeat for review until new ones arrive.')}</p>`;
 return h}

function today1(d){const L=d.lv,n=d.n,x=d.x,ws=todayWordIds(d).map(getW);
 // 1 단어
 x.w=x.w||{};const wDone=!!d.p.w;
 let b1=ws.map(w=>{const v=x.w[w.id];return `<div class="card word"><div class="wrow"><div class="grow">${KO(w.ko,'kbig')}${prOn()?prLine(w):''}</div>${sayB(w.ko)}${starBtn(w.id)}</div>
 <div class="mean">${M(w.ar,w.en)}</div>
 <div class="ex"><div class="wrow">${KO(w.ex,'grow')}${sayB(w.ex,'sm')}</div><div class="exa">${M(w.exa,w.exe)}</div></div>
 <div class="row two"><button class="btn sm${v===1?' sel':' ghost'}" data-a="wk" data-id="${w.id}" data-v="1">${X('أعرفها','I knew it')}</button><button class="btn sm${v===0?' sel cor':' ghost'}" data-a="wk" data-id="${w.id}" data-v="0">${X('لم أعرفها','New to me')}</button></div></div>`}).join('');
 // 2 복습
 const rl=reviewList(d);let b2;
 if(!rl.length)b2=`<div class="card note">${X('لا توجد كلمات للمراجعة اليوم. ستظهر هنا كلمات الأيام السابقة حسب جدول التكرار (١، ٣، ٧، ١٤، ٣٠ يومًا).','Nothing to review yet. Past words come back on a 1·3·7·14·30-day schedule.')}</div>${d.p.r?'':`<button class="btn wide" data-a="rdone">${X('حسنًا','OK')}</button>`}`;
 else{const i=Math.min(x.ri|0,rl.length);if(i>=rl.length||d.p.r)b2=`<div class="card note">✓ ${X('راجعت','Reviewed')} ${rl.length} ${X('كلمات','words')}</div>`;
  else{const w=getW(rl[i]);b2=`<p class="note"><span dir="ltr">${i+1}/${rl.length}</span></p><div class="card flash"><div class="wrow"><div class="grow">${KO(w.ko,'kbig')}</div>${sayB(w.ko)}${starBtn(w.id)}</div>${K.rv?`${prOn()?prLine(w):''}<div class="mean">${M(w.ar,w.en)}</div><div class="row two"><button class="btn" data-a="rv" data-v="1">${X('عرفتها','Knew it')}</button><button class="btn cor" data-a="rv" data-v="0">${X('نسيتها','Forgot')}</button></div>`:`<button class="btn wide ghost" data-a="reveal">${X('اكشف المعنى','Show meaning')}</button>`}</div>`}}
 // 3 문장 + 받아쓰기
 const SL=SH.SL[L],ss=[0,1,2].map(j=>SL[(n*3+j)%SL.length]);
 let b3=ss.map(s=>`<div class="card sent"><div class="wrow">${KO(s[0],'grow ks')}${sayB(s[0])}</div>${prOn()&&s[3]?`<div class="pr" dir="ltr">${esc(s[3])}</div>`:''}<div class="mean">${M(s[1],s[2])}</div></div>`).join('');
 const dict=n>0?SL[((n-1)*3+(n%3))%SL.length]:null;
 if(dict){x.dc=x.dc||{pick:[]};const ch=chipsSeeded(tok(dict[0]),hash(today()+'dc'));const built=x.dc.pick.map(i=>ch[i].t).join(' ');const ok=x.dc.ok;
  b3+=`<div class="card dict"><b>✍️ ${X('إملاء: جملة الأمس','Dictation: yesterday\'s sentence')}</b><p class="note">${X('استمع ثم رتّب الكلمات.','Listen, then put the words in order.')}</p><div class="row"><button class="btn ghost sm" data-a="say" data-t="${esc(dict[0])}">🔊 ${X('استمع','Listen')}</button><button class="btn ghost sm" data-a="say" data-t="${esc(dict[0])}" data-r=".6">🐢 ${X('ببطء','Slow')}</button></div>
  <div class="build" dir="ltr" lang="ko">${built?esc(built):'<span class="ph">…</span>'}</div>
  ${ok?`<p class="ok">✓ ${X('صحيح!','Correct!')} — ${M(dict[1],dict[2])}</p>`:`<div class="chips" dir="ltr">${ch.map((c,i)=>`<button class="chip" data-a="dcp" data-i="${i}" ${x.dc.pick.includes(i)?'disabled':''} lang="ko">${esc(c.t)}</button>`).join('')}</div><div class="row"><button class="btn ghost sm" data-a="dcx">${X('مسح','Clear')}</button>${x.dc.bad?`<span class="no">${X('ليس بعد، حاول مرة أخرى','Not yet, try again')}</span>`:''}</div>`}</div>`}
 b3+=d.p.s?'':`<button class="btn wide" data-a="sdone" ${dict&&!x.dc.ok?'disabled':''}>${X('أكملت الجمل','Done with sentences')}</button>`;
 // 4 만들기
 const WL=SH.WL[L];x.k=x.k||[{},{},{}];
 let b4=[0,1,2].map(j=>{const it=WL[(n*3+j)%WL.length],st=x.k[j];st.pick=st.pick||[];const ch=chipsSeeded(tok(it[1]).concat(it[2]||[]),hash(today()+'k'+j));const built=st.pick.map(i=>ch[i].t).join(' ');
  return `<div class="card bld"><div class="q">${M(it[0],it[4])}</div><div class="build" dir="ltr" lang="ko">${built?esc(built):'<span class="ph">…</span>'}</div>
  ${st.res!=null?`<p class="${st.res?'ok':'no'}">${st.res?'✓ '+X('ممتاز!','Great!'):'✗ '+X('الجواب:','Answer:')} ${KO(it[1])} ${sayB(it[1],'sm')}</p>`:`<div class="chips" dir="ltr">${ch.map((c,i)=>`<button class="chip" data-a="kp" data-j="${j}" data-i="${i}" ${st.pick.includes(i)?'disabled':''} lang="ko">${esc(c.t)}</button>`).join('')}</div><div class="row"><button class="btn ghost sm" data-a="kx" data-j="${j}">${X('مسح','Clear')}</button><button class="btn sm" data-a="kc" data-j="${j}" ${st.pick.length?'':'disabled'}>${X('تحقّق','Check')}</button></div>`}</div>`}).join('');
 // 5 대화
 const D=SH.DL[L][n%SH.DL[L].length];x.q=x.q||[null,null];
 let b5=`<div class="card dlg"><div class="wrow"><b class="grow">${KO(D.k)} · ${M(D.t,SH.TOPIC[L][n%10][1])}</b><button class="btn ghost sm" data-a="playall">▶ ${X('استمع للكل','Play all')}</button></div><p class="note">${X('اضغط على الكلمات المسطّرة لترى معناها.','Tap underlined words to see their meaning.')}</p>
 ${D.lines.map((l,li)=>`<div class="line"><div class="wrow"><span class="spk" dir="ltr" lang="ko">${esc(l.s)}</span><div class="grow" dir="ltr" lang="ko">${glossLine(l.ko,D,li)}</div>${sayB(l.ko,'sm')}</div><div class="mean">${M(l.ar,l.en)}</div></div>`).join('')}</div>
 ${D.q.map((q,qi)=>{const p=x.q[qi];return `<div class="card aq"><b>${qi+1}. ${M(q.q,q.qe)}</b><div class="opts">${q.o.map((o,oi)=>`<button class="opt${p!=null?(oi===q.a?' r':oi===p?' w':''):''}" data-a="aq" data-q="${qi}" data-o="${oi}" ${p!=null?'disabled':''}>${M(o,QE(L,n,qi).o[oi])}</button>`).join('')}</div>${p!=null?`<p class="note">${p===q.a?'✓ ':'✗ '}${M(q.e,QE(L,n,qi).e)}</p>`:''}</div>`}).join('')}`;
 const wsub=`<span dir="ltr">${Object.keys(x.w).length}/5</span>`,ksub=`<span dir="ltr">${x.k.filter(s=>s.res!=null).length}/3</span>`;
 return sec('w',X('كلمات اليوم','Today\'s words'),wsub,b1,d.p.w)+sec('r',X('مراجعة','Review'),rl.length?`<span dir="ltr">${Math.min(x.ri|0,rl.length)}/${rl.length}</span>`:'—',b2,d.p.r)+sec('s',X('جمل + إملاء','Sentences + dictation'),'3',b3,d.p.s)+sec('k',X('ركّب الجملة بالكورية','Build it in Korean'),ksub,b4,d.p.k)+sec('a',X('حوار قصير','Short dialogue'),esc(D.k),b5,d.p.a)}
function QE(L,n,qi){const d=SH.DLE&&SH.DLE[L]&&SH.DLE[L][n%10];return (d&&d[qi])||{o:[],e:''}}
function glossLine(ko,D,li){return ko.split(/(\s+)/).map((t,ti)=>{const k=t.replace(/[.,!?~…]/g,'');if(D.g[k])return `<button class="gl" data-a="gl" data-k="${esc(k)}" data-li="${li}">${esc(t)}</button>`;return esc(t)}).join('')}

function today0(d){const n=d.n,x=d.x,day=SH.HG0[n],R=rng(hash(today()+'h0'));
 // 1 새 글자
 let b1=day.letters.map(l=>`<div class="card letter"><div class="wrow"><div class="lbig" dir="ltr" lang="ko">${esc(l.c)}</div><div class="grow"><div class="pr"><b dir="ltr">${esc(l.rom)}</b>${LG()==='en'?'':' · '+esc(l.ar)}</div><div class="tip">💡 ${M(l.tip[0],l.tip[1])}</div></div>${sayB(letterSay(l.c))}</div></div>`).join('')+(d.p.w?'':`<button class="btn wide" data-a="h1done">${X('تعلّمت الحروف ✓','I learned them ✓')}</button>`);
 // 2 듣고 고르기
 if(!x.lq){const singles=day.letters.map(l=>l.c).filter(c=>c.length===1);const syls=[];
  singles.forEach(c=>{if(JUNG.includes(c))syls.push(com('ㅇ',c));else if(CHO.includes(c))syls.push(com(c,['ㅏ','ㅗ','ㅣ','ㅜ'][Math.floor(R()*4)]))});
  day.words.forEach(w=>[...w[0]].filter(isSyl).forEach(s=>syls.push(s)));
  const tg=shuf([...new Set(syls)],R).slice(0,6);x.lq=tg.map(s=>{const o=shuf([s].concat(sylDistract(s,R).slice(0,3)),R);return{s,o,a:o.indexOf(s),p:null}})}
 const qi=x.lq.findIndex(q=>q.p==null);let b2;
 if(qi<0)b2=`<div class="card note">✓ <span dir="ltr">${x.lq.filter(q=>q.p===q.a).length}/${x.lq.length}</span> ${X('صحيحة','correct')}</div>`;
 else{const q=x.lq[qi];b2=`<p class="note"><span dir="ltr">${qi+1}/${x.lq.length}</span> — ${X('استمع واختر الحرف الصحيح','Listen and pick the right syllable')}</p><div class="card center"><button class="btn big-say" data-a="say" data-t="${esc(q.s)}">🔊</button></div><div class="opts grid4">${q.o.map((o,oi)=>`<button class="opt kopt" data-a="lq" data-o="${oi}" lang="ko">${esc(o)}</button>`).join('')}</div>${K.lqfb||''}`}
 // 3 글자 만들기
 if(!x.bq){const syl=[];day.words.forEach(w=>[...w[0]].filter(isSyl).forEach(s=>syl.push(s)));x.bq=shuf([...new Set(syl)],R).slice(0,4).map(s=>({s,pick:[],ok:0}))}
 const bi=x.bq.findIndex(q=>!q.ok);let b3;
 if(bi<0)b3=`<div class="card note">✓ ${X('ركّبت','Built')}: ${x.bq.map(q=>KO(q.s)).join(' ')}</div>`;
 else{const q=x.bq[bi],need=dec(q.s).filter(Boolean),ch=jamoChips(q.s,n);const built=buildPrev(q.pick.map(i=>ch[i]));
  b3=`<p class="note"><span dir="ltr">${bi+1}/${x.bq.length}</span> — ${X('اضغط الحرف الساكن ثم المتحرك','Tap the consonant, then the vowel')}${need.length>2?X(' ثم الحرف الأخير',' then the final'):''}</p>
  <div class="card center"><div class="target">${esc(sylRom(q.s))}</div>${sayB(q.s)}<div class="build big" dir="ltr" lang="ko">${built||'<span class="ph">?</span>'}</div></div>
  <div class="chips jamo" dir="ltr">${ch.map((c,i)=>`<button class="chip" data-a="bp" data-i="${i}" lang="ko">${esc(c)}</button>`).join('')}</div><div class="row"><button class="btn ghost sm" data-a="bx">${X('مسح','Clear')}</button>${K.bfb||''}</div>`}
 // 4 단어 읽기
 x.kr=x.kr||[];let b4=`<p class="note">${X('حاول قراءة الكلمة بنفسك أولًا، ثم اكشف النطق.','Try reading it yourself first, then reveal.')}</p>`+day.words.map((w,j)=>{const id='0-'+(n*5+j),open=x.kr.includes(j);return `<div class="card word"><div class="wrow"><div class="grow">${KO(w[0],'kbig')}</div>${open?sayB(w[0])+starBtn(id):''}</div>${open?`<div class="pr">${LG()==='en'?'':`<span>${esc(w[2])}</span> · `}<span dir="ltr">${esc(w[1])}</span></div><div class="mean">${M(w[3],w[4])}</div>`:`<button class="btn ghost sm" data-a="kr" data-j="${j}">${X('اكشف','Reveal')}</button>`}</div>`}).join('');
 // 5 복습
 if(!x.rq){const prev=HGW.filter(w=>w.day<n),src=prev.length>=4?prev:HGW.filter(w=>w.day<=n);const pick=shuf(src,R).slice(0,6);
  x.rq=pick.map((w,i)=>{const kind=i%2;const others=shuf(src.filter(o=>o.id!==w.id),R).slice(0,3);const o=shuf([w].concat(others),R);return{id:w.id,kind,o:o.map(z=>z.id),a:o.indexOf(w),p:null}})}
 const ri=x.rq.findIndex(q=>q.p==null);let b5;
 if(ri<0)b5=`<div class="card note">✓ <span dir="ltr">${x.rq.filter(q=>q.p===q.a).length}/${x.rq.length}</span> ${X('صحيحة','correct')}</div>`;
 else{const q=x.rq[ri],w=getW(q.id);b5=`<p class="note"><span dir="ltr">${ri+1}/${x.rq.length}</span></p><div class="card center">${q.kind?`<button class="btn big-say" data-a="say" data-t="${esc(w.ko)}">🔊</button><p class="note">${X('أي كلمة سمعت؟','Which word did you hear?')}</p>`:`${KO(w.ko,'kbig')}<p class="note">${X('ما معنى هذه الكلمة؟','What does it mean?')}</p>`}</div><div class="opts">${q.o.map((id,oi)=>{const o=getW(id);return `<button class="opt${q.kind?' kopt':''}" data-a="rq" data-o="${oi}" ${q.kind?'lang="ko"':''}>${esc(q.kind?o.ko:prim(o.ar,o.en))}</button>`}).join('')}</div>${K.rqfb||''}`}
 lsSet(LS,S);
 return sec('w',X('حروف جديدة','New letters'),day.letters.map(l=>l.c).join(' '),b1,d.p.w)+sec('r',X('استمع واختر','Listen & pick'),`<span dir="ltr">${x.lq.filter(q=>q.p!=null).length}/${x.lq.length}</span>`,b2,d.p.r)+sec('s',X('ركّب المقطع','Build a syllable'),`<span dir="ltr">${x.bq.filter(q=>q.ok).length}/${x.bq.length}</span>`,b3,d.p.s)+sec('k',X('اقرأ الكلمات','Read words'),`<span dir="ltr">${x.kr.length}/5</span>`,b4,d.p.k)+sec('a',X('مراجعة','Review quiz'),`<span dir="ltr">${x.rq.filter(q=>q.p!=null).length}/${x.rq.length}</span>`,b5,d.p.a)}
const RC=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'],RV=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'],RF=['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
const AC=['ك','كّ','ن','د','تّ','ر','م','ب','بّ','س','سّ','','ج','جّ','تش','كْه','تْه','پ','هـ'],AV=['ا','ي','يا','يي','و','ي','يو','يي','و','وا','وي','وي','يو','و','وو','وي','وي','يو','ُ','أي','ي'],AF=['','ك','ك','ك','ن','ن','ن','ت','ل','ك','م','ل','ل','ل','ب','ل','م','ب','ب','ت','ت','نغ','ت','ت','ك','ت','ب','ت'];
function sylRom(s){if(!isSyl(s))return s;const k=s.charCodeAt(0)-0xAC00,i=Math.floor(k/588),j=Math.floor(k%588/28),f=k%28;const ar=(i===11?'أ':AC[i])+AV[j]+AF[f],ro=RC[i]+RV[j]+RF[f];return LG()==='en'?ro:ar+' · '+ro}
function jamoChips(s,n){const need=dec(s).filter(Boolean),R=rng(hash(s+today()));const pool=new Set(need);
 const extra=shuf(CHO.split('').concat(JUNG.split('').slice(0,21)),R);for(const c of extra){if(pool.size>=need.length+4)break;if(!pool.has(c))pool.add(c)}return shuf([...pool],R)}
function buildPrev(arr){if(!arr.length)return'';const[a,b,c]=arr;if(arr.length===1)return esc(a);const s=com(a,b,c||'');return s?esc(s):esc(arr.join(''))}

/* ---------- 단어장 ---------- */
function vWords(){const all=Object.entries(S.srs).map(([id,v])=>({id,v,w:getW(id)})).filter(x=>x.w).sort((a,b)=>(b.v.at||'').localeCompare(a.v.at||''));
 const st=Object.keys(S.star).map(id=>({id,w:getW(id),v:S.srs[id]||{}})).filter(x=>x.w),gw=Object.entries(S.gw||{}).map(([id,v])=>({id,w:getW(id),v})).filter(x=>x.w).sort((a,b)=>b.v.n-a.v.n);
 const L=K.wf==='star'?st:K.wf==='gw'?gw:all;
 let h=`<section><h2>${X('كلماتي','My words')}</h2><p class="sub">${X('كل كلمة تعلّمتها تعود للمراجعة تلقائيًا. النجمة = كلمات صعبة أريد مراجعتها أكثر.','Every word you learn comes back for review. Star = hard words to review more.')}</p>
 <div class="seg3">${[['all','الكل','All',all.length],['star','⭐ النجوم','⭐ Starred',st.length],['gw','❌ أخطاء الألعاب','❌ Game mistakes',gw.length]].map(([k,a,e,c])=>`<button class="${K.wf===k?'on':''}" data-a="wf" data-k="${k}">${prim(a,e)} <span dir="ltr">${c}</span></button>`).join('')}</div>`;
 if(!L.length)h+=`<div class="card note">${K.wf==='star'?X('اضغط ⭐ على أي كلمة لإضافتها هنا.','Tap ⭐ on any word to add it here.'):K.wf==='gw'?X('الكلمات التي تخطئ فيها في الألعاب تظهر هنا.','Words you miss in games show up here.'):X('ابدأ درس اليوم وستظهر كلماتك هنا.','Start today\'s lesson and your words appear here.')}</div>`;
 h+=L.map(({id,w,v})=>{const op=K.wopen===id;return `<div class="card wl${op?' op':''}"><div class="wrow"><button class="grow wlb" data-a="wopen" data-id="${esc(id)}">${KO(w.ko,'kmid')} <span class="mean">${M(w.ar,w.en)}</span>${K.wf==='gw'?` <span class="bdg">×${v.n}</span>`:''}</button>${sayB(w.ko,'sm')}${starBtn(id)}</div>${op?`${w.rom?prLine(w):''}${w.ex?`<div class="ex"><div class="wrow">${KO(w.ex,'grow')}${sayB(w.ex,'sm')}</div><div class="exa">${M(w.exa,w.exe)}</div></div>`:''}${v.due?`<p class="note">${X('المراجعة القادمة','Next review')}: <span dir="ltr">${v.due}</span></p>`:''}`:''}</div>`}).join('')+`</section>`;
 return h}

/* ---------- 퀴즈 (테스트·도전장) ---------- */
function mkQs(ids,seed,n=10){const R=rng(seed),src=shuf(ids,R).slice(0,n);return src.map((id,i)=>mkQ(id,i%2,R)).filter(Boolean)}
function mkQ(id,dir,R){const w=getW(id);if(!w)return null;const P=pool(w.lv).map(getW).filter(o=>o&&o.id!==w.id&&o.ar!==w.ar&&o.ko!==w.ko);const others=shuf(P,R).slice(0,3);const o=shuf([w].concat(others),R);return{id,dir,o:o.map(z=>dir?z.ko:prim(z.ar,z.en)),a:o.indexOf(w),q:dir?prim(w.ar,w.en):w.ko}}
function startQuiz(kind,qs,extra){T=Object.assign({kind,qs,i:0,pick:null,score:0,done:false,miss:[]},extra||{});render()}
function vQuiz(){const q=T.qs[T.i],p=T.pick;return `<section class="quiz"><div class="wrow"><button class="ib" data-a="qquit" aria-label="خروج">✕</button><b class="grow">${T.title||''}</b><span class="note" dir="ltr">${T.i+1}/${T.qs.length}</span></div>
 <div class="qbar"><i style="width:${T.i/T.qs.length*100}%"></i></div><div class="card center qcard">${q.dir?`<div class="qtext">${esc(q.q)}</div><p class="note">${X('اختر بالكورية','Pick the Korean')}</p>`:`${KO(q.q,'kbig')} ${sayB(q.q)}<p class="note">${X('ما المعنى؟','What does it mean?')}</p>`}</div>
 <div class="opts">${q.o.map((o,oi)=>`<button class="opt${q.dir?' kopt':''}${p!=null?(oi===q.a?' r':oi===p?' w':''):''}" data-a="qp" data-o="${oi}" ${p!=null?'disabled':''} ${q.dir?'lang="ko"':''}>${esc(o)}</button>`).join('')}</div>
 ${p!=null?`<button class="btn wide" data-a="qnext">${T.i+1<T.qs.length?X('التالي','Next'):X('النتيجة','See result')}</button>`:''}</section>`}
function vResult(){const tot=T.qs.length,sc=T.score;let h=`<section class="center"><div class="gico">${sc/tot>=.8?'🏆':sc/tot>=.5?'👍':'💪'}</div><h2 class="cen"><span dir="ltr">${sc}/${tot}</span></h2><p class="sub">${T.title||''}</p>`;
 if(T.kind==='chmake')h+=T.cid?`<div class="card"><b>⚔️ ${X('تم إنشاء التحدي!','Challenge created!')}</b><p class="note">${X('أرسل الرابط لأصدقائك. من يحصل على نتيجة أعلى؟','Send the link to friends. Who scores higher?')}</p><button class="btn wide" data-a="chshare" data-id="${T.cid}">${X('أرسل التحدي','Send challenge')}</button></div>`:`<p class="note">${X('جارٍ إنشاء التحدي…','Creating challenge…')}</p>`;
 if(T.kind==='chal'&&T.cid)h+=chalBoard(T.cid);
 if(T.miss.length)h+=`<div class="card left"><b>📝 ${X('راجع هذه الكلمات','Review these')}</b>${T.miss.map(id=>{const w=getW(id);return w?`<div class="wrow">${KO(w.ko,'grow')}<span class="mean">${M(w.ar,w.en)}</span>${starBtn(id)}</div>`:''}).join('')}</div>`;
 return h+`<button class="btn wide ghost" data-a="qquit">${X('رجوع','Back')}</button></section>`}
function testIds(){return Object.keys(S.srs).filter(id=>getW(id)&&id[0]!=='g')}
function vTest(){if(T&&['week','star'].includes(T.kind))return T.done?vResult():vQuiz();const ids=testIds(),st=Object.keys(S.star).filter(getW);
 const last=(S.tests||[]).slice(-5).reverse();
 return `<section><h2>${X('اختبار','Tests')}</h2><p class="sub">${X('١٠ أسئلة، اتجاهين: الكورية ← المعنى، والمعنى ← الكورية.','10 questions, both directions.')}</p>
 <div class="card"><b>📅 ${X('اختبار الأسبوع','Weekly test')}</b><p class="note">${X('من الكلمات التي تعلّمتها','From the words you learned')} (<span dir="ltr">${ids.length}</span>)</p><button class="btn wide" data-a="tweek" ${ids.length<4?'disabled':''}>${ids.length<4?X('تعلّم ٤ كلمات على الأقل','Learn at least 4 words'):X('ابدأ','Start')}</button></div>
 <div class="card"><b>⭐ ${X('اختبار النجوم','Starred test')}</b><p class="note">${X('الكلمات التي وضعت عليها نجمة','Your starred words')} (<span dir="ltr">${st.length}</span>)</p><button class="btn wide ghost" data-a="tstar" ${st.length<4?'disabled':''}>${st.length<4?X('ضع نجمة على ٤ كلمات','Star 4 words first'):X('ابدأ','Start')}</button></div>
 ${last.length?`<div class="card"><b>${X('آخر النتائج','Recent results')}</b>${last.map(t=>`<div class="wrow"><span class="grow" dir="ltr">${t.d}</span><span>${t.k==='star'?'⭐':'📅'}</span><b dir="ltr">${t.s}/${t.n}</b></div>`).join('')}</div>`:''}</section>`}

/* ---------- 게임: 60초 스피드 퀴즈 ---------- */
function gStart(){if(G&&G.raf)cancelAnimationFrame(G.raf);const P=pool(S.level).filter(getW);G={on:1,score:0,combo:0,dur:60000,t0:performance.now(),P,cur:null,fx:'',miss:[],n:0,ok:0};gNext();G.raf=requestAnimationFrame(gTick)}
function gNext(){const R=Math.random;G.cur=mkQ(G.P[Math.floor(R()*G.P.length)],R()<.5?0:1,R);G.qt=performance.now();gDraw()}
function gDraw(){const c=G.cur;$('#app').innerHTML=`<div class="game"><div class="ghead wrap"><button class="ib" data-a="gquit" aria-label="خروج">✕</button><b class="grow">⚡ ${X('تحدي ٦٠ ثانية','60s speed quiz')}</b><span class="gpill" dir="ltr">⏱ <b id="gtime">60</b></span><span class="gpill" dir="ltr">★ <b>${G.score}</b></span></div>
 <div class="wrap"><div class="qbar"><i id="gbar" style="width:100%"></i></div><div class="card center qcard">${c.dir?`<div class="qtext">${esc(c.q)}</div>`:KO(c.q,'kbig')}</div><div class="opts">${c.o.map((o,j)=>`<button class="opt${c.dir?' kopt':''}" data-a="gans" data-o="${j}" ${c.dir?'lang="ko"':''}>${esc(o)}</button>`).join('')}</div><div class="gfx">${G.fx}${G.combo>2?` <span class="combo">🔥×${G.combo}</span>`:''}</div></div></div>`}
function gTick(now){if(!G||!G.on)return;const left=Math.max(0,G.dur-(now-G.t0));const t=$('#gtime'),b=$('#gbar');if(t)t.textContent=Math.ceil(left/1000);if(b)b.style.width=(left/G.dur*100)+'%';if(left<=0)return gFinish();G.raf=requestAnimationFrame(gTick)}
function gMiss(id){S.gw=S.gw||{};const o=S.gw[id]||{n:0};o.n++;o.at=today();S.gw[id]=o}
function gAnswer(o){if(!G||!G.on)return;const c=G.cur,w=getW(c.id);G.n++;if(o===c.a){G.combo++;G.ok++;const pts=10+Math.min(G.combo,10)*2;G.score+=pts;G.fx=`<span class="ok">+${pts}</span>`}else{G.combo=0;G.fx=`<span class="no">✗ ${KO(w.ko)} = ${M(w.ar,w.en)}</span>`;gMiss(c.id);G.miss.push(c.id)}gNext()}
function gFinish(){G.on=0;cancelAnimationFrame(G.raf);const wk=weekStart(today());if(S.gb.wk!==wk)S.gb={wk,best:0};const nb=G.score>S.gb.best;if(nb)S.gb.best=G.score;save();pushBoard();
 const ms=[...new Set(G.miss)];$('#app').innerHTML=`<div class="game"><div class="wrap center" style="padding-top:40px"><div class="gico">${nb?'🏆':'⚡'}</div><h2 class="cen" dir="ltr">${G.score}</h2><p class="sub">${nb?X('رقم قياسي جديد هذا الأسبوع!','New best this week!'):X('أفضل نتيجة هذا الأسبوع','Best this week')+': '+S.gb.best}</p><p class="note">${X('صحيحة','Correct')}: <span dir="ltr">${G.ok}/${G.n}</span></p>
 ${ms.length?`<div class="card left"><b>❌ ${X('أخطاء (محفوظة في «كلماتي»)','Mistakes (saved in My words)')}</b>${ms.map(id=>{const w=getW(id);return `<div class="wrow">${KO(w.ko,'grow')}<span class="mean">${M(w.ar,w.en)}</span></div>`}).join('')}</div>`:''}
 <div class="row two"><button class="btn" data-a="gstart">${X('مرة أخرى','Play again')}</button><button class="btn ghost" data-a="gquit">${X('رجوع','Back')}</button></div></div></div>`;G=null}

/* ---------- 서버 (Firebase) ---------- */
async function initFB(){const cfg=window.FIREBASE_CONFIG;if(!cfg||!cfg.apiKey)return;const B='https://www.gstatic.com/firebasejs/10.12.2/';
 const[a,au,fs]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
 const app=a.initializeApp(cfg),auth=au.getAuth(app);const cur=await new Promise(res=>{const un=au.onAuthStateChanged(auth,u=>{un();res(u)})});
 const user=cur||(await au.signInAnonymously(auth)).user;const db=fs.getFirestore(app);FB={fs,db,uid:user.uid,pid:user.uid};
 try{let link=null;try{const ls=await fs.getDoc(fs.doc(db,'links',user.uid));if(ls.exists())link=ls.data()}catch(e){}
  const code=(link&&link.code)||S.code||'';if(code){const as=await fs.getDoc(fs.doc(db,'accounts',code));if(as.exists()){const r=as.data();FB.pid=String(r.pid||user.uid);if(r.state&&r.state.nick&&(!S.nick||(r.updated||0)>(S.updated||0)))S=Object.assign(blank(),r.state);S.code=code;lsSet(LS,S);if(!link)await fs.setDoc(fs.doc(db,'links',user.uid),{pid:FB.pid,code}).catch(()=>{})}else S.code=''}}catch(e){console.warn('account',e)}}
async function ensureAccount(){if(!FB||S.code||!S.nick)return;const{fs,db,uid}=FB,code=genCode(10);try{S.updated=Date.now();const st=JSON.parse(JSON.stringify(Object.assign({},S,{code})));await fs.setDoc(fs.doc(db,'accounts',code),{pid:uid,state:st,updated:S.updated});await fs.setDoc(fs.doc(db,'links',uid),{pid:uid,code});S.code=code;FB.pid=uid;lsSet(LS,S)}catch(e){console.warn('ensureAccount',e)}}
async function findCode(raw){const code=normCode(raw);if(code.length!==10){toast(X('تحقّق من الرمز (١٠ خانات)','Check the code (10 characters)'));return}if(!FB){toast(X('جارٍ الاتصال بالخادم…','Connecting…'));return}if(code===S.code){toast(X('هذا هو حسابك الحالي','This is your current account'));return}
 try{const s=await FB.fs.getDoc(FB.fs.doc(FB.db,'accounts',code));if(!s.exists()){toast(X('لم نجد هذا الرمز','Code not found'));return}const r=s.data();K.pend={code,pid:String(r.pid||''),state:r.state||{}};render()}catch(e){toast(X('حدث خطأ، حاول لاحقًا','Error, try later'))}}
async function useCode(){const p=K.pend;if(!p||!FB||!p.pid)return;const{fs,db,uid}=FB;try{await fs.setDoc(fs.doc(db,'links',uid),{pid:p.pid,code:p.code});FB.pid=p.pid;S=Object.assign(blank(),p.state);S.code=p.code;lsSet(LS,S);K.pend=null;NET.board=null;NET.groups={};toast(X('تم ربط الحساب','Account restored')+' — '+esc(S.nick));loadGroups();location.hash='#today';render()}catch(e){toast(X('لم نتمكن من ربط الحساب','Could not restore'))}}
function myEntry(){const d=S.days[today()];return{n:S.nick.slice(0,12),l:S.level|0,s:streak(),w:weekPts(),td:today(),tp:d?Object.keys(d.p||{}).length:0,g:S.gb.wk===weekStart(today())?S.gb.best|0:0,t:totalDays()}}
let pushT=null;function pushBoard(){if(!FB||!S.nick||S.level<0)return;clearTimeout(pushT);pushT=setTimeout(()=>{const{fs,db}=FB,e=myEntry();if(NET.board)NET.board[FB.pid]=e;fs.setDoc(fs.doc(db,'boards',weekStart(today())),{[FB.pid]:e},{merge:true}).catch(err=>console.warn('board',err));const dd=S.days[today()];fs.setDoc(fs.doc(db,'stats',today()),{[FB.pid]:{n:e.n,l:e.l,g:S.lang||'',tp:e.tp,c:dd&&dd.c?1:0,f:S.start||today(),s:e.s}},{merge:true}).catch(()=>{})},800)}
async function loadBoard(force){if(!FB||NET.bBusy)return;if(!force&&NET.board&&Date.now()-NET.boardAt<60000)return;NET.bBusy=1;try{const sn=await FB.fs.getDoc(FB.fs.doc(FB.db,'boards',weekStart(today())));NET.board=sn.exists()?sn.data():{}}catch(e){NET.board=NET.board||{}}
 if(S.nick&&S.level>=0)NET.board[FB.pid]=myEntry();NET.boardAt=Date.now();NET.bBusy=0;if(['#rank','#today','','#'].includes(location.hash||'#today'))render()}
async function loadLeague(force){if(!FB||NET.lBusy)return;if(!force&&NET.league&&Date.now()-NET.leagueAt<60000)return;NET.lBusy=1;try{const sn=await FB.fs.getDoc(FB.fs.doc(FB.db,'leagues',weekStart(today())));NET.league=sn.exists()?sn.data():{}}catch(e){NET.league=NET.league||{}}NET.leagueAt=Date.now();NET.lBusy=0;if(location.hash==='#rank')render()}
async function share(title,text,url){try{if(navigator.share){await navigator.share({title,text,url});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(text+'\n'+url);toast(X('تم نسخ الرابط. أرسله في واتساب أو إنستغرام.','Link copied. Paste it in WhatsApp or Instagram.'))}catch(e){prompt('',url)}}
const baseUrl=()=>location.origin+location.pathname;

/* ---------- 그룹 ---------- */
async function loadGroups(){if(!FB)return;for(const c of S.groups||[]){try{const sn=await FB.fs.getDoc(FB.fs.doc(FB.db,'groups',c));if(sn.exists()){NET.groups[c]=sn.data();if(!NET.groups[c].m||!NET.groups[c].m[FB.pid]){S.groups=S.groups.filter(x=>x!==c);delete NET.groups[c];save();toast(X('لم تعد عضوًا في مجموعة','You are no longer in a group'))}}else{S.groups=S.groups.filter(x=>x!==c);save()}}catch(e){}}if(!K.rk.g&&S.groups[0])K.rk.g=S.groups[0];render()}
async function groupCreate(name){name=String(name||'').trim().slice(0,20);if(!name){toast(X('اكتب اسم المجموعة','Enter a group name'));return}if(!FB){toast(X('يحتاج اتصالًا بالخادم','Needs the server'));return}if((S.groups||[]).length>=3){toast(X('الحد الأقصى ٣ مجموعات','Max 3 groups'));return}
 const{fs,db}=FB;for(let t=0;t<4;t++){const code=genCode(6);try{const ex=await fs.getDoc(fs.doc(db,'groups',code));if(ex.exists())continue;const g={name,by:FB.pid,at:Date.now(),m:{[FB.pid]:S.nick.slice(0,12)}};await fs.setDoc(fs.doc(db,'groups',code),g);NET.groups[code]=g;S.groups=(S.groups||[]).concat(code);K.rk={scope:'grp',g:code,tab:'s'};save();toast(X('تم إنشاء المجموعة! أرسل رابط الدعوة.','Group created! Send the invite link.'));render();return}catch(e){console.warn(e)}}toast(X('لم نتمكن من الإنشاء','Could not create'))}
async function groupJoin(raw){const code=normCode(raw);if(code.length!==6){toast(X('رمز المجموعة ٦ خانات','Group code is 6 characters'));return}if(!FB){toast(X('يحتاج اتصالًا بالخادم','Needs the server'));return}if((S.groups||[]).includes(code)){K.rk={scope:'grp',g:code,tab:'s'};location.hash='#rank';render();return}if((S.groups||[]).length>=3){toast(X('يمكنك الانضمام إلى ٣ مجموعات كحد أقصى','You can join up to 3 groups'));return}
 const{fs,db}=FB;try{const sn=await fs.getDoc(fs.doc(db,'groups',code));if(!sn.exists()){toast(X('لم نجد هذه المجموعة','Group not found'));return}const g=sn.data();if(Object.keys(g.m||{}).length>=(g.max||50)){toast(X('المجموعة ممتلئة (٥٠ شخصًا)','Group is full (50)'));return}
  await fs.updateDoc(fs.doc(db,'groups',code),{['m.'+FB.pid]:S.nick.slice(0,12)});g.m=Object.assign({},g.m,{[FB.pid]:S.nick.slice(0,12)});NET.groups[code]=g;S.groups=(S.groups||[]).concat(code);K.rk={scope:'grp',g:code,tab:'s'};save();toast('👥 '+X('انضممت إلى','Joined')+' '+esc(g.name));location.hash='#rank';render()}catch(e){toast(X('لم نتمكن من الانضمام','Could not join'))}}
async function groupLeave(code,who){if(!FB)return;const{fs,db}=FB,g=NET.groups[code];if(!g)return;try{await fs.updateDoc(fs.doc(db,'groups',code),{['m.'+(who||FB.pid)]:fs.deleteField()});if(!who||who===FB.pid){S.groups=S.groups.filter(x=>x!==code);delete NET.groups[code];K.rk={scope:'all',g:S.groups[0]||'',tab:'s'};save()}else{delete g.m[who]}render()}catch(e){toast(X('حدث خطأ','Error'))}}
async function groupRename(code,name){name=String(name||'').trim().slice(0,20);if(!name||!FB)return;try{await FB.fs.updateDoc(FB.fs.doc(FB.db,'groups',code),{name});NET.groups[code].name=name;render()}catch(e){toast(X('حدث خطأ','Error'))}}
function groupInvite(code){const g=NET.groups[code];share(APP_EN,`👥 ${S.nick}: ${X('انضم إلى مجموعتنا','Join our group')} «${g?g.name:''}» ${X('في سلامهي لنتعلّم الكورية معًا! الرمز','on Salamhae and let\'s learn Korean together! Code')} ${code}`.replace(/<[^>]+>/g,''),baseUrl()+'?g='+code)}
function groupLine(){const c=S.groups&&S.groups[0],g=c&&NET.groups[c];if(!g||!NET.board)return'';const ids=Object.keys(g.m||{}),B=NET.board,t=today();const done=ids.filter(id=>B[id]&&B[id].td===t&&B[id].tp>=5).length;const rank=ids.map(id=>({id,w:B[id]?B[id].w|0:0})).sort((a,b)=>b.w-a.w).findIndex(x=>x.id===FB.pid)+1;
 return `<a class="gline" href="#rank" data-a="rkg" data-g="${c}">👥 <b>${esc(g.name)}</b>: ${X('اليوم أكمل','today')} <b dir="ltr">${done}/${ids.length}</b> · ${X('ترتيبي','my rank')} <b dir="ltr">${rank||'-'}</b></a>`}

/* ---------- 콕 찌르기 ---------- */
async function loadPokes(){if(!FB)return;try{const sn=await FB.fs.getDocs(FB.fs.collection(FB.db,'pokes',FB.pid,'in'));NET.pokes=sn.docs.map(d=>Object.assign({id:d.id},d.data())).filter(p=>Date.now()-(p.at||0)<3*864e5);if(NET.pokes.length)render()}catch(e){}}
async function poke(id,nick){if(!FB||id===FB.pid)return;try{await FB.fs.setDoc(FB.fs.doc(FB.db,'pokes',id,'in',FB.pid),{n:S.nick.slice(0,12),at:Date.now()});toast('👉 '+X('نكزت','Poked')+' '+esc(nick))}catch(e){toast(X('حدث خطأ','Error'))}}
function pokeBar(){if(!NET.pokes.length||isDone(today()))return'';return `<div class="pokebar"><span class="grow">👉 <b>${NET.pokes.map(p=>esc(p.n)).slice(0,3).join('، ')}</b> ${X('نكزك: هيا ادرس اليوم!','poked you: study today!')}</span><button class="ib" data-a="pokex" aria-label="إغلاق">✕</button></div>`}
async function clearPokes(){const L=NET.pokes;NET.pokes=[];render();if(!FB)return;for(const p of L)FB.fs.deleteDoc(FB.fs.doc(FB.db,'pokes',FB.pid,'in',p.id)).catch(()=>{})}

/* ---------- 도전장 ---------- */
function chalIds(){const own=testIds();const P=own.length>=10?own:own.concat(pool(Math.max(1,S.level)).filter(id=>id[0]!=='g').filter(id=>!own.includes(id)));return shuf(P).slice(0,10)}
function chalMake(grp){if(!FB){toast(X('يحتاج اتصالًا بالخادم','Needs the server'));return}const ids=chalIds(),seed=Math.floor(Math.random()*1e9);startQuiz('chmake',mkQs(ids,seed,10),{ids,seed,grp:grp||'',title:'⚔️ '+X('تحدٍّ جديد','New challenge')});location.hash='#play'}
async function chalCreate(){const{fs,db}=FB,id=genCode(8);try{await fs.setDoc(fs.doc(db,'challenges',id),{by:FB.pid,n:S.nick.slice(0,12),ids:T.ids,seed:T.seed,grp:T.grp||'',at:Date.now(),sc:{[FB.pid]:{n:S.nick.slice(0,12),s:T.score,at:Date.now()}}});T.cid=id;S.chals=(S.chals||[]).filter(c=>c.id!==id).concat({id,mine:1}).slice(-20);save();NET.chals[id]={by:FB.pid,n:S.nick,grp:T.grp,sc:{[FB.pid]:{n:S.nick,s:T.score}}};render()}catch(e){toast(X('لم نتمكن من إنشاء التحدي','Could not create the challenge'))}}
function chalShare(id){const d=NET.chals[id],me=d&&d.sc&&FB&&d.sc[FB.pid];share(APP_EN,`⚔️ ${S.nick} ${X('يتحدّاك في الكورية!','challenges you in Korean!')} ${me?X('نتيجتي','My score')+' '+me.s+'/10':''}`.replace(/<[^>]+>/g,''),baseUrl()+'?c='+id)}
async function chalOpen(id){if(!FB||!id)return;try{const sn=await FB.fs.getDoc(FB.fs.doc(FB.db,'challenges',id));if(!sn.exists()){toast(X('لم نجد التحدي','Challenge not found'));return}const d=sn.data();NET.chals[id]=d;if(!(S.chals||[]).some(c=>c.id===id)){S.chals=(S.chals||[]).concat({id}).slice(-20);save()}K.chin=id;location.hash='#play';render()}catch(e){}}
function chalTake(id){const d=NET.chals[id];if(!d)return;startQuiz('chal',mkQs(d.ids,d.seed,10),{cid:id,title:'⚔️ '+esc(d.n)});K.chin=null}
async function chalFinish(){const{fs,db}=FB,id=T.cid;try{await fs.updateDoc(fs.doc(db,'challenges',id),{['sc.'+FB.pid]:{n:S.nick.slice(0,12),s:T.score,at:Date.now()}});const d=NET.chals[id];if(d){d.sc=Object.assign({},d.sc,{[FB.pid]:{n:S.nick,s:T.score}})}render()}catch(e){toast(X('لم نتمكن من حفظ النتيجة','Could not save score'))}}
async function loadChals(force){if(!FB||NET.cBusy)return;if(!force&&Date.now()-NET.chalAt<30000)return;NET.cBusy=1;for(const c of (S.chals||[]).slice(-10)){try{const sn=await FB.fs.getDoc(FB.fs.doc(FB.db,'challenges',c.id));if(sn.exists())NET.chals[c.id]=sn.data()}catch(e){}}NET.chalAt=Date.now();NET.cBusy=0;render()}
async function loadGroupChals(code){if(!FB||!code||Date.now()-(NET.gchAt[code]||0)<30000)return;NET.gchAt[code]=Date.now();try{const{fs,db}=FB;const sn=await fs.getDocs(fs.query(fs.collection(db,'challenges'),fs.where('grp','==',code),fs.limit(20)));NET.gch[code]=sn.docs.map(d=>{NET.chals[d.id]=d.data();return d.id}).sort((a,b)=>(NET.chals[b].at||0)-(NET.chals[a].at||0)).slice(0,5);render()}catch(e){console.warn(e)}}
function chalBoard(id){const d=NET.chals[id];if(!d)return'';const L=Object.entries(d.sc||{}).map(([pid,v])=>({pid,...v})).sort((a,b)=>b.s-a.s||(a.at||0)-(b.at||0));return `<div class="card left"><b>⚔️ ${esc(d.n)}${d.grp&&NET.groups[d.grp]?' · 👥 '+esc(NET.groups[d.grp].name):''}</b>${L.map((x,i)=>`<div class="wrow rk${FB&&x.pid===FB.pid?' me':''}"><span class="rn">${['🥇','🥈','🥉'][i]||i+1}</span><span class="grow">${esc(x.n)}</span><b dir="ltr">${x.s}/10</b></div>`).join('')}</div>`}
function chalBar(){const id=K.chin;if(!id||!NET.chals[id])return'';const d=NET.chals[id];if(FB&&d.sc&&d.sc[FB.pid])return'';return `<div class="card chl"><b>⚔️ ${esc(d.n)} ${X('يتحدّاك!','challenged you!')}</b><p class="note">${X('١٠ أسئلة. هل تستطيع الفوز؟','10 questions. Can you win?')}</p><button class="btn wide" data-a="chtake" data-id="${id}">${X('اقبل التحدي','Accept')}</button></div>`}

/* ---------- 단체전 ---------- */
const QD=6000,QN=15,RMAX=10;
function rlSub(){if(NET.roomsUn||!FB||RM)return;const{fs,db}=FB;NET.roomsUn=fs.onSnapshot(fs.query(fs.collection(db,'rooms'),fs.where('st','==','wait'),fs.limit(30)),sn=>{NET.rooms=sn.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>Date.now()-(r.hb||r.at||0)<10*60000&&(!r.grp||(S.groups||[]).includes(r.grp))).sort((a,b)=>b.at-a.at);const b=$('#rlist');if(b)b.innerHTML=rlHTML()},()=>{})}
function rlStop(){if(NET.roomsUn){try{NET.roomsUn()}catch(e){}NET.roomsUn=null}}
function rlHTML(){if(!FB)return `<p class="note">${X('تظهر الغرف عند الاتصال بالخادم','Rooms appear when connected')}</p>`;if(!NET.rooms.length)return `<p class="note">${X('لا توجد غرف مفتوحة الآن. أنشئ غرفة وادعُ أصدقاءك!','No open rooms. Create one and invite friends!')}</p>`;
 return NET.rooms.map(r=>`<div class="wrow room"><span class="grow"><b>${esc(r.hn)}</b> ${r.grp?`<span class="bdg">👥 ${esc((NET.groups[r.grp]||{}).name||'')}</span>`:'<span class="bdg">🌍</span>'} <span class="note">${lvName(r.lv)}</span></span><button class="btn sm" data-a="rjoin" data-id="${r.id}">${X('ادخل','Join')}</button></div>`).join('')}
async function rCreate(grp){if(!FB){toast(X('يحتاج اتصالًا بالخادم','Needs the server'));return}const{fs,db}=FB,id=genCode(6);try{await fs.setDoc(fs.doc(db,'rooms',id),{host:FB.pid,hn:S.nick.slice(0,12),lv:Math.max(1,S.level),grp:grp||'',st:'wait',at:Date.now(),hb:Date.now(),seed:0,rd:0});rSub(id)}catch(e){toast(X('لم نتمكن من إنشاء الغرفة','Could not create room'))}}
async function rJoin(id){if(!FB)return;try{const sn=await FB.fs.getDoc(FB.fs.doc(FB.db,'rooms',id));if(!sn.exists()||sn.data().st==='end'){toast(X('الغرفة غير موجودة','Room not found'));return}rSub(id)}catch(e){toast(X('لم نتمكن من الدخول','Could not join'))}}
function rSub(id){const{fs,db}=FB;rStop();rlStop();RM={id,room:null,ps:{},msgs:[]};const me=()=>fs.setDoc(fs.doc(db,'rooms',id,'p',FB.pid),{n:S.nick.slice(0,12),hb:Date.now()},{merge:true}).catch(()=>{});me();
 RM.hbt=setInterval(()=>{me();if(RM&&RM.room&&RM.room.host===FB.pid)fs.updateDoc(fs.doc(db,'rooms',id),{hb:Date.now()}).catch(()=>{})},15000);
 RM.u1=fs.onSnapshot(fs.doc(db,'rooms',id),sn=>{if(!RM)return;const old=RM.room;RM.room=sn.exists()?sn.data():null;if(!RM.room||RM.room.st==='end'){toast(X('أُغلقت الغرفة','Room closed'));rStop();render();return}
  if(RM.room.st==='play'&&(!old||old.st!=='play'||old.rd!==RM.room.rd)&&!TP)tBegin();else if(RM.room.st==='wait'&&TP&&!TP.on){TP=null;render()}else if(!TP)render()});
 RM.u2=fs.onSnapshot(fs.collection(db,'rooms',id,'p'),sn=>{if(!RM)return;RM.ps={};sn.docs.forEach(d=>RM.ps[d.id]=d.data());if(TP&&TP.fin)tFinal();else if(!TP)render()});
 RM.u3=fs.onSnapshot(fs.query(fs.collection(db,'rooms',id,'m'),fs.orderBy('at','desc'),fs.limit(30)),sn=>{if(!RM)return;RM.msgs=sn.docs.map(d=>d.data()).reverse();const b=$('#tmsgs');if(b){b.innerHTML=chatList();b.scrollTop=b.scrollHeight}},()=>{});
 location.hash='#play';render()}
function rStop(){if(RM){try{RM.u1&&RM.u1();RM.u2&&RM.u2();RM.u3&&RM.u3();clearInterval(RM.hbt)}catch(e){}}RM=null;if(TP){cancelAnimationFrame(TP.raf);TP=null}}
function rPlayers(){if(!RM)return[];return Object.entries(RM.ps).filter(([,p])=>p&&!p.left&&Date.now()-(p.hb||0)<60000).map(([id,p])=>Object.assign({id},p))}
function rLeave(){if(RM&&FB){const{fs,db}=FB;if(RM.room&&RM.room.host===FB.pid)fs.updateDoc(fs.doc(db,'rooms',RM.id),{st:'end'}).catch(()=>{});fs.setDoc(fs.doc(db,'rooms',RM.id,'p',FB.pid),{left:1},{merge:true}).catch(()=>{})}rStop();render()}
async function rStart(){if(!RM||!RM.room||RM.room.host!==FB.pid)return;if(rPlayers().length<2){toast(X('يلزم لاعبان على الأقل','Need at least 2 players'));return}try{await FB.fs.updateDoc(FB.fs.doc(FB.db,'rooms',RM.id),{st:'play',seed:Math.floor(Math.random()*1e9),rd:(RM.room.rd|0)+1,hb:Date.now()})}catch(e){toast(X('حدث خطأ','Error'))}}
function rAgain(){if(!RM||!RM.room||RM.room.host!==FB.pid)return;TP=null;FB.fs.updateDoc(FB.fs.doc(FB.db,'rooms',RM.id),{st:'wait',hb:Date.now()}).catch(()=>{});render()}
const QP=[['안녕하세요! 👋','مرحبًا!','Hello!'],['빨리 시작해요! ⏰','هيا نبدأ بسرعة!','Let\'s start soon!'],['잠깐만요! ✋','لحظة من فضلك!','Wait a sec!'],['준비됐어요! 👍','أنا جاهز!','I\'m ready!'],['시작할까? 🙋','هل نبدأ؟','Shall we start?'],['좀 더 기다릴까? ⏳','هل ننتظر قليلًا؟','Wait a bit more?'],['와, 대박! 😮','واو، رائع!','Wow, awesome!'],['ㅋㅋㅋ 😂','هههه','LOL'],['아깝다! 😭','يا خسارة!','So close!'],['한 판 더! 🔁','جولة أخرى!','One more round!'],['또 만나요! 👋','إلى اللقاء!','See you again!']];
function chatList(){const L=((RM&&RM.msgs)||[]).filter(m=>QP[m.k]);return L.length?L.map(m=>{const q=QP[m.k];return `<div class="msg${FB&&m.p===FB.pid?' me':''}"><b>${esc(m.n)}</b> <span lang="ko" dir="ltr">${esc(q[0])}</span> <small class="mq">${esc(prim(q[1],q[2]))}</small></div>`}).join(''):`<p class="note">${X('اضغط عبارة لترسلها 👋','Tap a phrase to send it 👋')}</p>`}
function rSend(k){k=+k;if(!QP[k]||!RM||!FB)return;if(K.tlast&&Date.now()-K.tlast<1500){toast(X('انتظر قليلًا','Wait a moment'));return}K.tlast=Date.now();FB.fs.addDoc(FB.fs.collection(FB.db,'rooms',RM.id,'m'),{p:FB.pid,n:S.nick.slice(0,12),k,at:Date.now()}).catch(()=>toast(X('لم تُرسل الرسالة','Message not sent')))}
function rInvite(){if(!RM)return;share(APP_EN,`👥 ${S.nick}: ${X('تعال نلعب مسابقة الكلمات الكورية الآن!','Come play a Korean word battle now!')}`.replace(/<[^>]+>/g,''),baseUrl()+'?r='+RM.id)}
function vRoom(){const r=RM.room;if(!r)return `<section><p class="note">…</p><button class="btn ghost wide" data-a="rleave">${X('خروج','Leave')}</button></section>`;const L=rPlayers(),host=r.host===FB.pid;
 return `<section><h2>👥 ${X('مسابقة جماعية','Team battle')}</h2><p class="sub">${X('رمز الغرفة','Room')} <b dir="ltr">${esc(RM.id)}</b> · <span dir="ltr">${L.length}/${RMAX}</span> · ${lvName(r.lv)} ${r.grp?'· 👥 '+esc((NET.groups[r.grp]||{}).name||''):''}</p>
 <div class="card">${L.map(p=>`<div class="wrow"><span class="grow">${esc(p.n)}${p.id===FB.pid?' ('+X('أنا','me')+')':''}</span>${p.id===r.host?`<span class="bdg ok">${X('المضيف','host')}</span>`:''}</div>`).join('')}</div>
 <div class="card note">${X(`${QN} كلمة، ${QD/1000} ثوانٍ لكل كلمة. الإجابة الصحيحة الأسرع = نقاط أكثر. المراكز ١·٢·٣ تحصل على ٥·٣·١ نقاط في دوري الأسبوع.`,`${QN} words, ${QD/1000}s each. Faster correct = more points. Top 3 get 5·3·1 league points.`)}</div>
 <div class="row two"><button class="btn ghost" data-a="rinv">${X('ادعُ أصدقاءك','Invite')}</button>${host?`<button class="btn" data-a="rstart" ${L.length<2?'disabled':''}>${L.length<2?X('بانتظار لاعب آخر','Waiting for players'):X('ابدأ','Start')}</button>`:`<span class="note center">${X('بانتظار المضيف…','Waiting for host…')}</span>`}</div>
 <div class="card tchat"><b>💬 ${X('دردشة الانتظار','Lobby chat')}</b><div class="tmsgs" id="tmsgs">${chatList()}</div><div class="quick">${QP.map((q,i)=>`<button class="qp" data-a="rqk" data-k="${i}"><span lang="ko" dir="ltr">${esc(q[0])}</span><small>${esc(prim(q[1],q[2]))}</small></button>`).join('')}</div><p class="note">${X('للأمان، الدردشة بعبارات جاهزة فقط — وهي تدريب على الكورية أيضًا!','For safety, chat uses ready-made phrases only — Korean practice too!')}</p></div>
 <button class="btn ghost wide" data-a="rleave">${X('خروج من الغرفة','Leave room')}</button></section>`}
function tBegin(){const r=RM.room,R=rng(r.seed|0),P=pool(r.lv).filter(getW),qs=[];const used=new Set();while(qs.length<QN&&used.size<P.length){const id=P[Math.floor(R()*P.length)];if(used.has(id))continue;used.add(id);qs.push(mkQ(id,R()<.5?0:1,R))}
 TP={on:1,rd:r.rd,qs,ans:{},start:performance.now()+3500,i:-1,cd:0};TP.raf=requestAnimationFrame(tTick)}
function tTick(now){if(!TP||!TP.on)return;const el=now-TP.start;if(el<0){const c=Math.ceil(-el/1000);if(TP.cd!==c){TP.cd=c;$('#app').innerHTML=`<div class="game"><div class="wrap center" style="padding-top:90px"><div class="gico">👥</div><h2 class="cen">${X('استعد!','Get ready!')}</h2><div class="count" dir="ltr">${c}</div></div></div>`}}
 else{const i=Math.floor(el/QD);if(i>=QN)return tEnd();if(i!==TP.i){TP.i=i;TP.t0=TP.start+i*QD;tDraw()}const b=$('#gbar');if(b)b.style.width=(100-(now-TP.t0)/QD*100)+'%'}TP.raf=requestAnimationFrame(tTick)}
function tScore(p){if(!p||p.rd!==TP.rd||!p.a)return 0;let s=0;Object.values(p.a).forEach(v=>{if(typeof v==='number'&&v>=0)s+=100+Math.round(50*Math.max(0,1-v/QD))});return s}
function tBoardHTML(){return rPlayers().map(p=>({n:p.n,id:p.id,s:tScore(p)})).sort((a,b)=>b.s-a.s).map((x,k)=>`<span class="tb${x.id===FB.pid?' me':''}">${k+1}. ${esc(x.n)} <b dir="ltr">${x.s}</b></span>`).join('')}
function tDraw(){const c=TP.qs[TP.i],an=TP.ans[TP.i];$('#app').innerHTML=`<div class="game"><div class="ghead wrap"><button class="ib" data-a="tquit" aria-label="خروج">✕</button><b class="grow">👥 <span dir="ltr">${TP.i+1}/${QN}</span></b></div><div class="wrap"><div class="tboard">${tBoardHTML()}</div><div class="qbar"><i id="gbar" style="width:100%"></i></div>
 <div class="card center qcard">${c.dir?`<div class="qtext">${esc(c.q)}</div>`:KO(c.q,'kbig')}</div><div class="opts">${c.o.map((o,j)=>`<button class="opt${c.dir?' kopt':''}${an!=null?(j===c.a?' r':j===an?' w':''):''}" data-a="tans" data-o="${j}" ${an!=null?'disabled':''} ${c.dir?'lang="ko"':''}>${esc(o)}</button>`).join('')}</div></div></div>`}
function tAnswer(o){if(!TP||!TP.on||TP.i<0||TP.ans[TP.i]!=null)return;const i=TP.i,c=TP.qs[i],rt=Math.round(performance.now()-TP.t0),ok=o===c.a;TP.ans[i]=o;if(!ok)gMiss(c.id);
 const me=RM.ps[FB.pid]=Object.assign({},RM.ps[FB.pid],{rd:TP.rd,a:Object.assign({},(RM.ps[FB.pid]||{}).rd===TP.rd?(RM.ps[FB.pid]||{}).a:{},{[i]:ok?rt:-1})});
 FB.fs.setDoc(FB.fs.doc(FB.db,'rooms',RM.id,'p',FB.pid),{rd:TP.rd,a:me.a,hb:Date.now()},{merge:true}).catch(()=>{});tDraw()}
function tEnd(){TP.on=0;cancelAnimationFrame(TP.raf);save();$('#app').innerHTML=`<div class="game"><div class="wrap center" style="padding-top:90px"><div class="gico">⏱</div><h2 class="cen">${X('انتهى! نحسب النتائج…','Done! Counting…')}</h2></div></div>`;setTimeout(()=>{if(!TP)return;TP.fin=1;tFinal()},2000)}
function tFinal(){if(!TP||!RM||!RM.room)return;const sc=rPlayers().map(p=>({id:p.id,n:p.n,s:tScore(p)})).sort((a,b)=>b.s-a.s),k=sc.findIndex(x=>x.id===FB.pid),n=sc.length,lp=n>=2&&k>=0&&k<3?[5,3,1][k]:0,key=RM.id+':'+TP.rd;
 if(!TP.lg&&n>=2&&k>=0&&!S.lgd.includes(key)){TP.lg=1;S.lgd=S.lgd.concat(key).slice(-30);save();const{fs,db}=FB;fs.setDoc(fs.doc(db,'leagues',weekStart(today())),{[FB.pid]:{n:S.nick.slice(0,12),p:fs.increment(lp),g:fs.increment(1),w:fs.increment(k===0?1:0)}},{merge:true}).then(()=>{NET.leagueAt=0}).catch(()=>{})}
 const host=RM.room.host===FB.pid,ms=TP.qs.filter((c,i)=>TP.ans[i]!==c.a);
 $('#app').innerHTML=`<div class="game"><div class="wrap center" style="padding-top:24px"><div class="gico">${k===0?'🏆':'👥'}</div><h2 class="cen">${X('النتائج','Results')}</h2><div class="card left">${sc.map((x,j)=>`<div class="wrow rk${x.id===FB.pid?' me':''}"><span class="rn">${['🥇','🥈','🥉'][j]||j+1}</span><span class="grow">${esc(x.n)}</span><b dir="ltr">${x.s}</b></div>`).join('')}</div>
 <p>${lp?X('نقاط الدوري هذا الأسبوع','League points this week')+` <b dir="ltr">+${lp}</b>`:X('ادخل المراكز الثلاثة الأولى لتحصل على نقاط الدوري!','Finish top 3 to earn league points!')}</p>
 ${ms.length?`<div class="card left"><b>❌ ${X('أخطاء','Mistakes')}</b>${ms.map(c=>{const w=getW(c.id);return `<div class="wrow">${KO(w.ko,'grow')}<span class="mean">${M(w.ar,w.en)}</span></div>`}).join('')}</div>`:''}
 <div class="row two">${host?`<button class="btn" data-a="ragain">${X('جولة أخرى','Play again')}</button>`:''}<button class="btn ghost" data-a="rleave">${X('خروج','Leave')}</button></div>${host?'':`<p class="note">${X('عندما يضغط المضيف «جولة أخرى» تعود إلى الغرفة.','When the host taps "Play again" you return to the room.')}</p>`}</div></div>`}

/* ---------- 게임 탭 ---------- */
function vPlay(){if(T&&['chal','chmake'].includes(T.kind))return T.done?vResult():vQuiz();if(RM)return vRoom();if(FB&&ready){rlSub();loadChals(false)}
 const wk=weekStart(today()),best=S.gb.wk===wk?S.gb.best:0;const my=(S.chals||[]).slice(-6).reverse().filter(c=>NET.chals[c.id]);
 const gs=(S.groups||[]).filter(c=>NET.groups[c]);
 return `<section>${chalBar()}<h2>${X('العب','Play')}</h2><p class="sub">${X('الألعاب تستخدم كلمات مستواك.','Games use words from your level.')}</p>
 <div class="card game-c"><div class="wrow"><span class="gico sm">⚡</span><div class="grow"><b>${X('تحدي ٦٠ ثانية','60-second speed quiz')}</b><p class="note">${X('أفضل نتيجة هذا الأسبوع','Best this week')}: <b dir="ltr">${best}</b></p></div><button class="btn" data-a="gstart">${X('العب','Play')}</button></div></div>
 <div class="card"><div class="wrow"><span class="gico sm">⚔️</span><div class="grow"><b>${X('تحدٍّ لصديق','Challenge a friend')}</b><p class="note">${X('أجب عن ١٠ أسئلة ثم أرسل الرابط. يجيب صديقك عن الأسئلة نفسها.','Answer 10 questions, then send the link. Your friend gets the same ones.')}</p></div></div><button class="btn wide" data-a="chmake" ${FB?'':'disabled'}>${X('أنشئ تحديًا','Create a challenge')}</button>${my.map(c=>chalBoard(c.id)+(c.mine?`<button class="btn ghost sm" data-a="chshare" data-id="${c.id}">${X('أرسل مجددًا','Send again')}</button>`:'')).join('')}</div>
 <div class="card"><div class="wrow"><span class="gico sm">👥</span><div class="grow"><b>${X('مسابقة جماعية مباشرة','Live team battle')}</b><p class="note">${X('حتى ١٠ لاعبين في الوقت نفسه، مع دردشة.','Up to 10 players at once, with chat.')}</p></div></div>
 <div class="row">${FB?`<button class="btn grow" data-a="rcreate" data-g="">🌍 ${X('غرفة للجميع','Public room')}</button>${gs.map(c=>`<button class="btn ghost grow" data-a="rcreate" data-g="${c}">👥 ${esc(NET.groups[c].name)}</button>`).join('')}`:`<p class="note">${X('يحتاج اتصالًا بالخادم','Needs the server')}</p>`}</div>
 <h3>${X('غرف مفتوحة','Open rooms')}</h3><div id="rlist">${rlHTML()}</div></div></section>`}

/* ---------- 랭킹 ---------- */
function vRank(){if(FB&&ready){loadBoard(false);loadLeague(false);if(K.rk.scope==='grp'&&K.rk.g)loadGroupChals(K.rk.g)}
 const gs=(S.groups||[]).filter(c=>NET.groups[c]);if(K.rk.scope==='grp'&&!gs.includes(K.rk.g))K.rk.g=gs[0]||'';
 const ws=weekStart(today());let h=`<section><h2>${X('ترتيب هذا الأسبوع','This week')}</h2><p class="sub" dir="ltr">${ws} ~ ${addD(ws,6)}</p>
 <div class="seg3">${[['all','🌍 الجميع','🌍 Everyone'],['grp','👥 مجموعتي','👥 My group']].map(([k,a,e])=>`<button class="${K.rk.scope===k?'on':''}" data-a="rks" data-k="${k}">${X(a,e)}</button>`).join('')}</div>`;
 if(K.rk.scope==='grp'){if(gs.length>1)h+=`<div class="chips gsel">${gs.map(c=>`<button class="chip${K.rk.g===c?' on':''}" data-a="rkg" data-g="${c}">${esc(NET.groups[c].name)}</button>`).join('')}</div>`;if(!gs.length)return h+groupForms()+`</section>`}
 h+=`<div class="seg3 sm">${[['s','📚 الدراسة','📚 Study'],['g','⚡ اللعبة','⚡ Game'],['l','👥 الدوري','👥 League']].map(([k,a,e])=>`<button class="${K.rk.tab===k?'on':''}" data-a="rkt" data-k="${k}">${X(a,e)}</button>`).join('')}</div>`;
 if(!FB)return h+`<div class="card note">${X('الترتيب يحتاج اتصالًا بالخادم.','Ranking needs the server.')}</div></section>`;
 if(!NET.board)return h+`<p class="note">${X('جارٍ التحميل…','Loading…')}</p></section>`;
 let rows=Object.entries(K.rk.tab==='l'?(NET.league||{}):NET.board).filter(([,v])=>v&&typeof v==='object'&&v.n).map(([id,v])=>Object.assign({id},v));
 const g=K.rk.scope==='grp'&&NET.groups[K.rk.g];if(g)rows=rows.filter(r=>g.m&&g.m[r.id]);
 const val=r=>K.rk.tab==='s'?r.w|0:K.rk.tab==='g'?r.g|0:r.p|0;rows=rows.filter(r=>K.rk.tab==='s'?true:val(r)>0).sort((a,b)=>val(b)-val(a)||(b.s|0)-(a.s|0));if(K.rk.scope==='all')rows=rows.slice(0,50);
 const t=today();
 h+=rows.length?`<div class="card rklist">${rows.map((r,i)=>{const me=r.id===FB.pid,dn=r.td===t?r.tp|0:0;return `<div class="wrow rk${me?' me':''}"><span class="rn">${['🥇','🥈','🥉'][i]||i+1}</span><span class="grow"><b>${esc(r.n)}</b>${me?' ('+X('أنا','me')+')':''}<small class="note">${K.rk.tab==='s'?`${lvName(r.l|0)} · 🔥<span dir="ltr">${r.s|0}</span> · ${X('اليوم','today')} <span dir="ltr">${dn}/5</span>`:K.rk.tab==='l'?`${X('مباريات','games')} <span dir="ltr">${r.g|0}</span> · ${X('فوز','wins')} <span dir="ltr">${r.w|0}</span>`:''}</small></span><b dir="ltr">${val(r)}</b>${g&&!me&&K.rk.tab==='s'&&dn<5?`<button class="btn ghost sm" data-a="poke" data-id="${r.id}" data-n="${esc(r.n)}">👉</button>`:''}</div>`}).join('')}</div>`:`<div class="card note">${X('لا أحد بعد هذا الأسبوع. كن الأول!','Nobody yet this week. Be first!')}</div>`;
 if(g)h+=groupPanel(K.rk.g);
 if(K.rk.scope==='all')h+=`<div class="card"><b>👥 ${X('رتّب مع أصدقائك فقط','Rank with just your friends')}</b><p class="note">${X('أنشئ مجموعة وأرسل الرمز لأصدقائك.','Create a group and send the code to friends.')}</p><button class="btn ghost wide" data-a="rks" data-k="grp">${X('المجموعات','Groups')}</button></div><div class="card"><b>📣 ${X('ادعُ صديقًا','Invite a friend')}</b><button class="btn ghost wide" data-a="appshare">${X('أرسل رابط التطبيق','Share app link')}</button></div>`;
 return h+`</section>`}
function groupPanel(code){const g=NET.groups[code],own=g.by===FB.pid,mem=Object.entries(g.m||{});const ch=(NET.gch[code]||[]).filter(id=>NET.chals[id]);
 return `<div class="card"><div class="wrow"><b class="grow">👥 ${esc(g.name)}</b><span class="note" dir="ltr">${mem.length}/50 · ${code}</span></div>
 <div class="row two"><button class="btn" data-a="ginv" data-g="${code}">${X('أرسل رابط الدعوة','Send invite')}</button><button class="btn ghost" data-a="chmake" data-g="${code}">⚔️ ${X('تحدٍّ للمجموعة','Group challenge')}</button></div>
 ${ch.length?`<h3>⚔️ ${X('تحديات المجموعة','Group challenges')}</h3>${ch.map(id=>{const d=NET.chals[id],mine=d.sc&&d.sc[FB.pid];return chalBoard(id)+(mine?'':`<button class="btn sm" data-a="chtake" data-id="${id}">${X('شارك','Take it')}</button>`)}).join('')}`:''}
 <details class="gman"><summary>${X('إدارة المجموعة','Manage group')}</summary>
 ${own?`<form class="crow" data-f="gren" data-g="${code}"><input type="text" maxlength="20" value="${esc(g.name)}"><button class="btn sm">${X('تغيير الاسم','Rename')}</button></form>${mem.filter(([id])=>id!==FB.pid).map(([id,n])=>`<div class="wrow"><span class="grow">${esc(n)}</span><button class="btn ghost sm" data-a="gkick" data-g="${code}" data-id="${id}">${X('إخراج','Remove')}</button></div>`).join('')}`:''}
 <button class="btn ghost wide" data-a="gleave" data-g="${code}">${X('مغادرة المجموعة','Leave group')}</button></details></div>${(S.groups||[]).length<3?groupForms():''}`}
function groupForms(){return `<div class="card"><b>${X('مجموعة جديدة','New group')}</b><form class="crow" data-f="gnew"><input type="text" maxlength="20" placeholder="${prim('اسم المجموعة','Group name')}"><button class="btn sm">${X('أنشئ','Create')}</button></form><b>${X('عندي رمز مجموعة','I have a group code')}</b><form class="crow" data-f="gjoin"><input type="text" maxlength="7" placeholder="ABC123" dir="ltr"><button class="btn sm ghost">${X('انضم','Join')}</button></form><p class="note">${X('حتى ٣ مجموعات لكل شخص، و٥٠ عضوًا لكل مجموعة.','Up to 3 groups per person, 50 members each.')}</p></div>`}

/* ---------- 설정 ---------- */
function isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone}
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
function a2hs(){if(isStandalone())return `<p class="note">✓ ${X('أنت تستخدم التطبيق من الشاشة الرئيسية.','You are using the home-screen app.')}</p>`;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 return (instEv?`<button class="btn wide" data-a="install">${X('أضف إلى الشاشة الرئيسية','Add to home screen')}</button>`:'')+`<p class="note">${ios?X('في سفاري: اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية».','In Safari: tap Share ⬆️ then "Add to Home Screen".'):X('في كروم: اضغط ⋮ ثم «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».','In Chrome: tap ⋮ then "Add to Home screen" or "Install app".')}</p>`}
function vSet(){const sw=(k,on,a,e)=>`<label class="wrow sw"><span class="grow">${X(a,e)}</span><input type="checkbox" data-a="sw" data-k="${k}" ${on?'checked':''}></label>`;
 return `<section><h2>${X('الإعدادات','Settings')}</h2>
 <div class="card"><b>🌐 ${X('لغة التطبيق','App language')}</b><div class="opts">${LANGS.map(([k,a])=>`<button class="opt langopt${LG()===k?' r':''}" data-a="setlang" data-k="${k}" dir="auto">${a}${LG()===k?' ✓':''}</button>`).join('')}</div><p class="note">${X('الكلمة بين القوسين تظهر بخط صغير.','The language in brackets appears in small text.')}</p>${sw('pr',prOn(),'عرض النطق','Show pronunciation')}</div>
 <div class="card"><b>${X('المستوى','Level')}</b><div class="seg3">${[0,1,2,3].map(l=>`<button class="${S.level===l?'on':''}" data-a="setlv" data-l="${l}">${prim(LVN[l][0],LVN[l][1])}</button>`).join('')}</div><button class="btn ghost wide" data-a="retest">${X('أعد اختبار المستوى','Retake level test')}</button></div>
 <div class="card"><b>${X('الاسم','Nickname')}</b><form class="crow" data-f="nick"><input type="text" maxlength="12" value="${esc(S.nick)}"><button class="btn sm">${X('حفظ','Save')}</button></form></div>
 <div class="card"><b>🔑 ${X('رمز الحساب','Account code')}</b><p class="note">${X('احفظ هذا الرمز. به تستعيد تقدّمك على جهاز آخر.','Keep this code to restore your progress on another device.')}</p>${S.code?`<div class="copy"><input type="text" readonly value="${fmtCode(S.code)}" dir="ltr" class="codebox"><button class="btn sm" data-a="copycode">${X('نسخ','Copy')}</button></div>`:`<p class="note">${FB?X('جارٍ الإنشاء…','Creating…'):X('يظهر عند الاتصال بالخادم','Shown when connected')}</p>`}
 ${K.pend?`<div class="card warn"><b>«${esc(K.pend.state.nick||'')}»</b><p class="note">${X('سيحلّ هذا الحساب محل تقدّمك على هذا الجهاز.','This account will replace progress on this device.')}</p><div class="row two"><button class="btn" data-a="usecode">${X('استخدمه','Use it')}</button><button class="btn ghost" data-a="nocode">${X('إلغاء','Cancel')}</button></div></div>`:`<form class="crow" data-f="code"><input type="text" maxlength="11" placeholder="XXXXX-XXXXX" dir="ltr"><button class="btn sm ghost">${X('استعادة','Restore')}</button></form>`}</div>
 <div class="card"><b>📱 ${X('أضف إلى الشاشة الرئيسية','Add to home screen')}</b>${a2hsSteps()}</div>
 <div class="card"><b>📖 ${X('دليل الاستخدام','How to use')}</b><button class="btn ghost wide" data-a="guide">${X('اعرض الدليل','Open the guide')}</button><button class="btn ghost wide" data-a="tipsreset">${X('أظهر نصائح التبويبات مجددًا','Show tab tips again')}</button></div>
 <div class="card about"><b>${X('عن الاسم','About the name')}</b><p>${X('«سلام» تعني السلام والتحية، و«살람해» يشبه صوت «사랑해» (أحبك). وكلمة «안녕» في التحية الكورية تعني أيضًا «السلام والطمأنينة» — «안녕» و«سلام» بالمعنى نفسه!','"Salam" means peace; "Salamhae" sounds like 사랑해 (I love you). Korean 안녕 also means peace — 안녕 and salam share the same meaning!')}</p></div>
 <a class="btn ghost wide" href="#today">${X('رجوع','Back')}</a></section>`}

/* ---------- 사용법·홈 화면 추가 ---------- */
const UA=navigator.userAgent||'';
const isIOS=/iphone|ipad|ipod/i.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
const isAndroid=/android/i.test(UA);
const inApp=/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|Line\/|KAKAOTALK|WhatsApp|Twitter/i.test(UA);
const GUIDE=[
 ['📅',['خمس خانات يوميًا','Five boxes a day'],[
  ['في تبويب «اليوم» خمس خانات. اضغط على الخانة لتفتحها.','The Today tab has five boxes. Tap a box to open it.'],
  ['عندما تنهي الخانة يظهر ✓ وتفتح الخانة التالية تلقائيًا.','When you finish a box it gets a ✓ and the next one opens.'],
  ['أكمل الخمس كلها = اكتمل يومك وتزيد سلسلة الأيام 🔥.','Finish all five = your day is done and your 🔥 streak grows.'],
  ['حوالي ١٠–١٥ دقيقة يوميًا. درس جديد كل يوم.','About 10–15 minutes a day. A new lesson every day.']]],
 ['📚',['كيف تعمل كل خانة؟','How each box works'],[
  ['١ كلمات: اقرأ واستمع، ثم اضغط «أعرفها» أو «لم أعرفها».','1 Words: read and listen, then tap "I knew it" or "New to me".'],
  ['٢ مراجعة: الكلمات القديمة تعود بعد ١، ٣، ٧، ١٤، ٣٠ يومًا.','2 Review: old words come back after 1, 3, 7, 14, 30 days.'],
  ['٣ جمل: استمع للجمل، ثم رتّب كلمات جملة الأمس (إملاء).','3 Sentences: listen, then put yesterday\'s sentence in order.'],
  ['٤ ركّب: اضغط الكلمات الكورية بالترتيب الصحيح ثم «تحقّق».','4 Build: tap the Korean words in the right order, then Check.'],
  ['٥ حوار: اضغط الكلمات المسطّرة لترى معناها، وأجب عن سؤالين.','5 Dialogue: tap underlined words for their meaning, then answer 2 questions.'],
  ['في مستوى الهانغول: حروف ← استمع واختر ← ركّب المقطع ← اقرأ ← راجع.','Hangul level: letters → listen & pick → build a syllable → read → review.']]],
 ['🔊',['استمع وانطق','Listen and speak'],[
  ['اضغط 🔊 لتسمع النطق الكوري، و🐢 لتسمعه ببطء.','Tap 🔊 to hear Korean, 🐢 to hear it slowly.'],
  ['النطق مكتوب بحروف عربية ولاتينية. يمكنك إخفاؤه من الإعدادات ⚙️.','Pronunciation is written in Arabic and Latin letters. You can hide it in Settings ⚙️.'],
  ['ردّد بصوت عالٍ بعد كل جملة — هذا أسرع طريق للتعلّم!','Repeat out loud after each sentence — the fastest way to learn!'],
  ['لا يوجد صوت؟ أضف «الكورية» في إعدادات الجهاز: الآيفون: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات. أندرويد: الإعدادات ← تحويل النص إلى كلام.','No sound? Add Korean in your device settings. iPhone: Settings → Accessibility → Spoken Content → Voices. Android: Settings → Text-to-speech.']]],
 ['⭐',['كلماتي والاختبارات','My words & tests'],[
  ['اضغط ⭐ على أي كلمة صعبة. كلمات النجوم تظهر أكثر في المراجعة.','Tap ⭐ on any hard word. Starred words come up more in review.'],
  ['تبويب «كلماتي»: كل كلماتك، والنجوم، وأخطاء الألعاب.','My words tab: all your words, starred ones and game mistakes.'],
  ['تبويب «اختبار»: اختبار الأسبوع واختبار النجوم (١٠ أسئلة).','Test tab: the weekly test and the starred test (10 questions).']]],
 ['🎮',['العب','Play'],[
  ['⚡ تحدي ٦٠ ثانية: أجب عن أكبر عدد من الكلمات. السلسلة الصحيحة تعطي نقاطًا أكثر.','⚡ 60-second quiz: answer as many words as you can. Streaks give more points.'],
  ['⚔️ تحدٍّ لصديق: أجب عن ١٠ أسئلة، ثم أرسل الرابط. صديقك يجيب عن الأسئلة نفسها.','⚔️ Challenge a friend: answer 10 questions, send the link; your friend gets the same ones.'],
  ['👥 مسابقة جماعية: حتى ١٠ لاعبين معًا. الأسرع والأصح يفوز ويحصل على نقاط الدوري.','👥 Team battle: up to 10 players. Fastest correct answers win league points.'],
  ['الدردشة في الغرفة بعبارات كورية جاهزة فقط — آمنة وتدريب على الكورية!','Room chat uses ready-made Korean phrases only — safe and good practice!']]],
 ['👥',['المجموعات والترتيب','Groups & ranking'],[
  ['تبويب «الترتيب» ← «👥 مجموعتي» ← أنشئ مجموعة.','Rank tab → "👥 My group" → create a group.'],
  ['اضغط «أرسل رابط الدعوة» وأرسله في واتساب أو إنستغرام.','Tap "Send invite" and share it on WhatsApp or Instagram.'],
  ['ترون ترتيبكم وكم خانة أكمل كل صديق اليوم.','See your ranking and how many boxes each friend did today.'],
  ['صديق لم يدرس اليوم؟ اضغط 👉 لتنكزه!','A friend hasn\'t studied today? Tap 👉 to poke them!'],
  ['حتى ٣ مجموعات لكل شخص، و٥٠ عضوًا لكل مجموعة.','Up to 3 groups per person, 50 members each.']]],
 ['🔑',['احفظ رمز حسابك','Save your account code'],[
  ['الإعدادات ⚙️ ← رمز الحساب (١٠ خانات).','Settings ⚙️ → Account code (10 characters).'],
  ['احفظه في الملاحظات أو التقط صورة للشاشة.','Save it in your notes or take a screenshot.'],
  ['بهذا الرمز تستعيد كل تقدّمك على هاتف جديد.','With this code you can restore all your progress on a new phone.']]],
 ['📱',['أضف التطبيق إلى الشاشة الرئيسية','Add the app to your home screen'],null]
];
function a2hsSteps(){if(isStandalone())return `<p class="ok">✓ ${X('رائع! أنت تستخدم التطبيق من الشاشة الرئيسية.','Great! You are using the home-screen app.')}</p>`;
 const ol=L=>`<ol class="steps">${L.map(s=>`<li>${X(s[0],s[1])}</li>`).join('')}</ol>`;let h=`<p class="note">${X('يفتح مثل التطبيق، بملء الشاشة، وبضغطة واحدة كل يوم. لا يحتاج متجر تطبيقات.','Opens like an app, full screen, one tap a day. No app store needed.')}</p>`;
 if(inApp)h+=`<div class="card warn"><b>⚠️ ${X('افتح الرابط في المتصفح أولًا','Open the link in your browser first')}</b>${ol([['أنت داخل تطبيق (إنستغرام / تيك توك / واتساب…).','You are inside an app (Instagram / TikTok / WhatsApp…).'],['اضغط ⋯ أو ⋮ في الأعلى.','Tap ⋯ or ⋮ at the top.'],[isIOS?'اختر «فتح في سفاري» أو «Open in browser».':'اختر «فتح في كروم» أو «Open in browser».',isIOS?'Choose "Open in Safari" / "Open in browser".':'Choose "Open in Chrome" / "Open in browser".']])}</div>`;
 if(instEv)h+=`<button class="btn wide" data-a="install">📲 ${X('ثبّت التطبيق الآن','Install the app now')}</button>`;
 if(isIOS&&/CriOS/.test(UA))h+=`<b>${X('آيفون — كروم','iPhone — Chrome')}</b>`+ol([['اضغط زر المشاركة ⬆️ بجانب العنوان في الأعلى.','Tap the Share button ⬆️ next to the address bar.'],['اختر «إضافة إلى الشاشة الرئيسية» ➕.','Choose "Add to Home Screen" ➕.'],['اضغط «إضافة».','Tap "Add".']]);
 else if(isIOS)h+=`<b>${X('آيفون — سفاري','iPhone — Safari')}</b>`+ol([['اضغط زر المشاركة ⬆️ (مربّع بسهم) في أسفل الشاشة.','Tap the Share button ⬆️ (square with an arrow) at the bottom.'],['انزل في القائمة واختر «إضافة إلى الشاشة الرئيسية» ➕.','Scroll down and choose "Add to Home Screen" ➕.'],['اضغط «إضافة» في الأعلى.','Tap "Add" at the top.'],['ستجد أيقونة «살» على شاشتك 🎉','You\'ll find the 살 icon on your home screen 🎉']]);
 else if(/SamsungBrowser/i.test(UA))h+=`<b>${X('سامسونج إنترنت','Samsung Internet')}</b>`+ol([['اضغط ☰ في الأسفل.','Tap ☰ at the bottom.'],['اختر «إضافة الصفحة إلى» ← «الشاشة الرئيسية».','Choose "Add page to" → "Home screen".'],['اضغط «إضافة».','Tap "Add".']]);
 else if(isAndroid)h+=`<b>${X('أندرويد — كروم','Android — Chrome')}</b>`+ol([['اضغط ⋮ في أعلى الشاشة.','Tap ⋮ at the top right.'],['اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».','Choose "Install app" or "Add to Home screen".'],['اضغط «تثبيت» أو «إضافة».','Tap "Install" or "Add".'],['ستجد أيقونة «살» على شاشتك 🎉','You\'ll find the 살 icon on your home screen 🎉']]);
 else h+=`<b>${X('على الهاتف','On your phone')}</b>`+ol([['افتح هذا الرابط على هاتفك في سفاري (آيفون) أو كروم (أندرويد).','Open this link on your phone in Safari (iPhone) or Chrome (Android).'],['آيفون: زر المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية».','iPhone: Share ⬆️ → "Add to Home Screen".'],['أندرويد: ⋮ ← «تثبيت التطبيق».','Android: ⋮ → "Install app".']]);
 return h}
function guideSlide(i){const g=GUIDE[i];return `<div class="gico">${g[0]}</div><h2 class="cen">${X(g[1][0],g[1][1])}</h2>${g[2]?`<ul class="gl2">${g[2].map(b=>`<li>${X(b[0],b[1])}</li>`).join('')}</ul>`:`<div class="card left">${a2hsSteps()}</div>`}`}
function vGuide(){const i=K.gi|0,last=i>=GUIDE.length-1;return `<div class="wrap hero guide">${guideSlide(i)}<div class="dots">${GUIDE.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><div class="row two">${i>0?`<button class="btn ghost" data-a="gprev">${X('السابق','Back')}</button>`:''}<button class="btn" data-a="gnext">${last?(S.guided?X('تمّ','Done'):X('لنبدأ!','Let\'s go!')):X('التالي','Next')}</button></div>${!last?`<button class="btn ghost wide sm" data-a="gskip">${X('تخطَّ','Skip')}</button>`:''}</div>`}
/* 탭 처음 들어갈 때 한 번 나오는 안내 */
const TIPS={today:[['اضغط على أي خانة لتفتحها. أكمل الخمس لتكمل يومك 🔥','Tap a box to open it. Finish all five to complete your day 🔥']],
 words:[['كل كلمة تتعلّمها تُحفظ هنا. اضغط الكلمة لترى المثال، و⭐ للكلمات الصعبة.','Every word you learn is saved here. Tap a word for its example, ⭐ for hard words.']],
 test:[['اختبر نفسك مرة في الأسبوع. الأخطاء تعود إلى المراجعة تلقائيًا.','Test yourself once a week. Mistakes go back into review automatically.']],
 play:[['⚡ وحدك، ⚔️ مع صديق برابط، 👥 مع عدة أصدقاء في الوقت نفسه.','⚡ alone, ⚔️ with a friend by link, 👥 with several friends at once.']],
 rank:[['أنشئ مجموعة وأرسل الرابط لأصدقائك لتتنافسوا معًا كل أسبوع.','Create a group and send the link to friends to compete every week.']]};
function tipCard(v){S.tips=S.tips||{};if(S.tips[v]||!TIPS[v])return'';return `<div class="card tip1"><div class="wrow"><span class="grow">💡 ${TIPS[v].map(t=>X(t[0],t[1])).join('<br>')}</span><button class="ib sm" data-a="tipx" data-k="${v}" aria-label="إغلاق">✕</button></div><button class="btn ghost sm" data-a="guide">📖 ${X('دليل الاستخدام الكامل','Full guide')}</button></div>`}
function a2hsCard(){if(isStandalone()||!S.guided)return'';const t=today();if(S.a2At&&S.a2At>t)return'';if(totalDays()<1)return'';return `<div class="card a2c"><div class="wrow"><span class="gico sm">📱</span><span class="grow"><b>${X('أضف «살람해» إلى الشاشة الرئيسية','Add Salamhae to your home screen')}</b><br><span class="note">${X('افتحه بضغطة واحدة كل يوم','Open it with one tap every day')}</span></span></div><div class="row two"><button class="btn sm" data-a="a2open">${X('كيف؟','How?')}</button><button class="btn ghost sm" data-a="a2later">${X('لاحقًا','Later')}</button></div></div>`}
function a2Modal(){return `<div class="cele" data-a="a2close"><div class="celein left" data-a="noop"><div class="wrow"><b class="grow">📱 ${X('أضف إلى الشاشة الرئيسية','Add to home screen')}</b><button class="ib sm" data-a="a2close" aria-label="إغلاق">✕</button></div>${a2hsSteps()}<button class="btn wide" data-a="a2close">${X('حسنًا','OK')}</button></div></div>`}

/* ---------- 처음 시작 ---------- */
function vOnb(){const o=K.ob;
 if(!S.lang||o.st==='lang')return `<div class="wrap hero"><div class="logo" dir="ltr" lang="ko">살람해</div><div class="logo-ar">${APP_AR} · ${APP_EN}</div><h2 class="cen">اختر لغة التطبيق<br><span class="note">Choose the app language</span></h2><div class="opts">${LANGS.map(([k,a])=>`<button class="opt langopt" data-a="setlang" data-k="${k}" dir="auto">${a}</button>`).join('')}</div><p class="note">${'الكلمة بين القوسين تظهر بخط صغير · The language in brackets appears in small text'}</p></div>`;
 if(o.st===0)return `<div class="wrap hero"><div class="logo" dir="ltr" lang="ko">살람해</div><div class="logo-ar">${APP_AR} · ${APP_EN}</div><p class="lead">${X('تعلّم الكورية التي تسمعها في الدراما والكيبوب — ١٠ دقائق يوميًا مع أصدقائك.','Learn the Korean you hear in K-dramas and K-pop — 10 minutes a day with friends.')}</p>
  ${inviteNote()}<form class="card" data-f="onick"><label><b>${X('ما اسمك؟','Your nickname')}</b></label><input type="text" maxlength="12" id="onick" placeholder="${prim('مثلًا: نور','e.g. Noor')}" value="${esc(S.nick)}"><button class="btn wide">${X('ابدأ','Start')}</button></form>
  <details class="card"><summary>🔑 ${X('عندي رمز حساب','I have an account code')}</summary><form class="crow" data-f="code"><input type="text" maxlength="11" placeholder="XXXXX-XXXXX" dir="ltr"><button class="btn sm ghost">${X('استعادة','Restore')}</button></form>${K.pend?`<div class="row two"><button class="btn" data-a="usecode">«${esc(K.pend.state.nick||'')}» ${X('استخدمه','use it')}</button></div>`:''}</details></div>`;
 if(o.st===1)return `<div class="wrap hero"><h2 class="cen">${X('هل تستطيع قراءة الحروف الكورية (الهانغول)؟','Can you read Korean letters (Hangul)?')}</h2><div class="lbig demo" dir="ltr" lang="ko">안녕하세요</div>
  <button class="btn wide" data-a="ob1" data-v="1">${X('نعم، أستطيع','Yes, I can')}</button><button class="btn wide ghost" data-a="ob1" data-v="0">${X('لا، أريد أن أبدأ من الحروف','No, start from letters')}</button></div>`;
 if(o.st===2){const q=SH.LTH[o.i];return `<div class="wrap hero"><p class="note">${X('تحقّق سريع','Quick check')} <span dir="ltr">${o.i+1}/4</span></p><h2 class="cen">${X('استمع واختر الكلمة','Listen and pick the word')}</h2><button class="btn big-say" data-a="say" data-t="${esc(q.ko)}">🔊</button><div class="opts grid2">${q.o.map(x=>`<button class="opt kopt" data-a="ob2" data-v="${esc(x)}" lang="ko">${esc(x)}</button>`).join('')}</div></div>`}
 if(o.st===3){const q=SH.LT[o.i];return `<div class="wrap hero"><p class="note">${X('اختبار المستوى','Level test')} <span dir="ltr">${o.i+1}/15</span></p><div class="qbar"><i style="width:${o.i/15*100}%"></i></div><div class="card center qcard">${KO(q.ko,'kbig')} ${sayB(q.ko)}</div><div class="opts">${q.o.map((x,i)=>`<button class="opt" data-a="ob3" data-v="${i}">${X(esc(x[0]),esc(x[1]))}</button>`).join('')}<button class="opt idk" data-a="ob3" data-v="-1">${X('لا أعرف','I don\'t know')}</button></div></div>`}
 if(o.st===4){const L=o.rec;return `<div class="wrap hero"><div class="gico">🎯</div><h2 class="cen">${X('مستواك المقترح','Suggested level')}: ${lvName(L)}</h2><p class="sub cen">${o.why||''}</p><div class="opts">${[0,1,2,3].map(l=>`<button class="opt${l===L?' r':''}" data-a="ob4" data-l="${l}">${lvName(l)}${l===L?' ✓':''}</button>`).join('')}</div></div>`}
 if(o.st===5)return vGuide();
 return ''}
function inviteNote(){const p=pendInv();if(p.g)return `<div class="card chl">👥 ${X('تمت دعوتك إلى مجموعة! أدخل اسمك للانضمام.','You were invited to a group! Enter your name to join.')}</div>`;if(p.c)return `<div class="card chl">⚔️ ${X('لديك تحدٍّ ينتظرك! أدخل اسمك أولًا.','A challenge is waiting! Enter your name first.')}</div>`;if(p.r)return `<div class="card chl">👥 ${X('دُعيت إلى مسابقة جماعية!','You were invited to a team battle!')}</div>`;return ''}
function pendInv(){try{return{g:localStorage.getItem('sh-g'),c:localStorage.getItem('sh-c'),r:localStorage.getItem('sh-r')}}catch(e){return{}}}
function obFinish(l){S.level=l;S.guided=false;K.ob={st:5,i:0};K.gi=0;if(!S.start)S.start=today();save();render()}
function handleInv(){if(!FB||!S.guided||S.level<0)return;const p=pendInv();try{localStorage.removeItem('sh-g');localStorage.removeItem('sh-c');localStorage.removeItem('sh-r')}catch(e){}if(p.g)groupJoin(p.g);if(p.c)chalOpen(p.c);if(p.r)rJoin(p.r)}
(()=>{try{const q=new URLSearchParams(location.search);['g','c','r'].forEach(k=>{const v=q.get(k);if(v)localStorage.setItem('sh-'+k,normCode(v))});if(q.toString())history.replaceState(null,'',location.pathname+location.hash)}catch(e){}})();

/* ---------- 팝업 ---------- */
function openPop(k,li){const d=plan(),D=SH.DL[d.lv][d.n%10],g=D.g[k];if(!g)return;const line=D.lines[+li];K.pop=1;const p=$('#pop');p.innerHTML=`<div class="popin"><div class="wrow">${KO(k,'kmid grow')}${sayB(g[0])}<button class="ib" data-a="popx" aria-label="إغلاق">✕</button></div><p class="note">${X('الأصل','Base form')}: ${KO(g[0])}</p><div class="mean">${M(g[1],g[2])}</div>${line?`<div class="ex">${KO(line.ko)}</div>`:''}</div>`;p.classList.add('on')}
function closePop(){K.pop=null;$('#pop').classList.remove('on')}

/* ---------- 렌더 ---------- */
function applyLang(){window.__SH_LANG=S.lang||'ar_en';const h=document.documentElement;h.dir=enMain()?'ltr':'rtl';h.lang=enMain()?'en':'ar'}
function render(){if(G||TP)return;applyLang();document.body.classList.toggle('nopr',!prOn());const app=$('#app');let v=(location.hash||'#today').slice(1)||'today';
 if(S.level<0||!S.nick||!S.guided){document.body.classList.remove('has-nav');app.innerHTML=vOnb();return}
 if(K.gshow){document.body.classList.remove('has-nav');app.innerHTML=vGuide();return}
 if(v==='set'){app.innerHTML=header()+`<main class="wrap">${vSet()}</main>`;document.body.classList.remove('has-nav');return}
 if(!TABS.some(t=>t[0]===v))v='today';
 if(T&&!T.done&&(['week','star'].includes(T.kind)&&v!=='test'||['chal','chmake'].includes(T.kind)&&v!=='play'))T=null;
 let body=v==='today'?vToday():v==='words'?vWords():v==='test'?vTest():v==='play'?vPlay():vRank();
 if(v!=='play'&&RM)body=`<a class="gline" href="#play">👥 ${X('أنت في غرفة مسابقة — اضغط للعودة','You are in a battle room — tap to return')}</a>`+body;
 if(!T&&!RM)body=tipCard(v)+body;
 if(v==='today')body=body.replace('<div class="dayhd">',a2hsCard()+'<div class="dayhd">');
 if(K.cele)body=celeHTML()+body;
 if(K.a2)body=a2Modal()+body;
 app.innerHTML=header()+`<main class="wrap">${body}</main>`+tabs(v);document.body.classList.add('has-nav');
 const tm=$('#tmsgs');if(tm)tm.scrollTop=tm.scrollHeight}
function celeHTML(){const lv=K.lvup;return `<div class="cele"><div class="celein"><div class="gico">${lv?'🎓':'🎉'}</div><h2 class="cen">${lv?X('أنهيت الهانغول! انتقلت إلى المستوى المبتدئ.','Hangul done! You moved to Beginner.'):X('أحسنت! أكملت درس اليوم','Great job! Today is done')}</h2><p class="cen">🔥 <b dir="ltr">${streak()}</b> ${X('أيام متتالية','day streak')}</p>${isStandalone()?'':`<p class="note cen">📱 ${X('أضف التطبيق إلى الشاشة الرئيسية لتعود غدًا بسهولة!','Add the app to your home screen to come back easily tomorrow!')}</p><button class="btn ghost wide" data-a="a2open">${X('كيف أضيفه؟','How to add it?')}</button>`}<button class="btn wide" data-a="celex">${X('رائع','Nice')}</button></div></div>`}

/* ---------- 이벤트 ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;if(el.tagName==='INPUT'&&el.type==='checkbox')return;const a=el.dataset.a;if(el.tagName==='A'&&a!=='rkg')e.preventDefault();act(a,el)});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.a==='sw'){S.pr=el.checked;save();render()}});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const inp=f.querySelector('input'),v=inp?inp.value:'',k=f.dataset.f;
 if(k==='onick'){const n=v.trim().slice(0,12);if(!n){toast(X('اكتب اسمك','Enter your name'));return}S.nick=n;save();K.ob={st:1};render()}
 else if(k==='nick'){const n=v.trim().slice(0,12);if(n){S.nick=n;save();pushBoard();toast('✓')}render()}
 else if(k==='code')findCode(v);else if(k==='gnew')groupCreate(v);else if(k==='gjoin')groupJoin(v);else if(k==='gren')groupRename(f.dataset.g,v);
 });
window.addEventListener('hashchange',()=>{closePop();if(location.hash!=='#play'){rlStop()}window.scrollTo(0,0);render()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePop()});

function act(a,el){const d=S.level>=0&&S.guided?plan():null,x=d&&d.x,ds=el.dataset;
 switch(a){
 case 'say':say(ds.t,ds.r?+ds.r:0);break;
 case 'open':K.open=K.open===ds.k?'':ds.k;render();break;
 case 'star':{const id=ds.id,w=getW(id);if(S.star[id])delete S.star[id];else{S.star[id]=1;if(!S.srs[id])S.srs[id]={st:0,due:addD(today(),1),at:today()}}save();el.classList.toggle('on',!!S.star[id]);break}
 case 'wk':{x.w=x.w||{};x.w[ds.id]=+ds.v;srsAdd(ds.id,+ds.v===1);if(Object.keys(x.w).length>=5&&!d.p.w)return partDone('w');save();render();break}
 case 'reveal':K.rv=true;render();break;
 case 'rv':{const rl=reviewList(d),i=x.ri|0;srsReview(rl[i],+ds.v===1);x.ri=i+1;K.rv=false;if(x.ri>=rl.length)return partDone('r');save();render();break}
 case 'rdone':partDone('r');break;
 case 'dcp':{x.dc.pick.push(+ds.i);x.dc.bad=0;const n=d.n,SL=SH.SL[d.lv],dict=SL[((n-1)*3+(n%3))%SL.length],ch=chipsSeeded(tok(dict[0]),hash(today()+'dc'));if(x.dc.pick.length===ch.length){if(x.dc.pick.map(i=>ch[i].t).join(' ')===normK(dict[0]))x.dc.ok=1;else{x.dc.pick=[];x.dc.bad=1}}save();render();break}
 case 'dcx':x.dc.pick=[];save();render();break;
 case 'sdone':partDone('s');break;
 case 'kp':{const st=x.k[+ds.j];st.pick.push(+ds.i);save();render();break}
 case 'kx':x.k[+ds.j].pick=[];save();render();break;
 case 'kc':{const j=+ds.j,st=x.k[j],n=d.n,WL=SH.WL[d.lv],it=WL[(n*3+j)%WL.length],ch=chipsSeeded(tok(it[1]).concat(it[2]||[]),hash(today()+'k'+j));const got=st.pick.map(i=>ch[i].t).join(' ');const ok=[it[1]].concat((it[3]||[]).map(z=>z[0])).some(s=>normK(s)===got);st.res=ok?1:0;if(x.k.every(s=>s.res!=null))return partDone('k');save();render();break}
 case 'aq':{x.q[+ds.q]=+ds.o;if(x.q.every(v=>v!=null))return partDone('a');save();render();break}
 case 'playall':{const D=SH.DL[d.lv][d.n%10];try{speechSynthesis.cancel();if(!voice)pickVoice();D.lines.forEach(l=>{const u=new SpeechSynthesisUtterance(l.ko.replace(/ㅋㅋ/g,'크크').replace(/ㅠㅠ/g,''));u.lang='ko-KR';if(voice)u.voice=voice;u.rate=S.level<=1?.85:.95;speechSynthesis.speak(u)})}catch(e){}break}
 case 'gl':openPop(ds.k,ds.li);break;
 case 'popx':closePop();break;
 // 레벨 0
 case 'h1done':partDone('w');break;
 case 'lq':{const q=x.lq.find(q=>q.p==null);q.p=+ds.o;K.lqfb=q.p===q.a?`<p class="ok">✓ ${KO(q.s)}</p>`:`<p class="no">✗ ${X('الصحيح','Answer')}: ${KO(q.s)}</p>`;if(x.lq.every(q=>q.p!=null)){K.lqfb='';return partDone('r')}save();render();{const nq=x.lq.find(q=>q.p==null);if(nq)setTimeout(()=>say(nq.s),500)};break}
 case 'bp':{const q=x.bq.find(q=>!q.ok),ch=jamoChips(q.s,d.n),need=dec(q.s).filter(Boolean);q.pick.push(+ds.i);K.bfb='';if(q.pick.length===need.length){const got=q.pick.map(i=>ch[i]);if(got.join('')===need.join('')){q.ok=1;say(q.s);K.bfb='';if(x.bq.every(q=>q.ok))return partDone('s')}else{q.pick=[];K.bfb=`<span class="no">${X('حاول مرة أخرى','Try again')}</span>`}}save();render();break}
 case 'bx':{const q=x.bq.find(q=>!q.ok);if(q)q.pick=[];render();break}
 case 'kr':{x.kr=x.kr||[];const j=+ds.j;if(!x.kr.includes(j)){x.kr.push(j);srsAdd('0-'+(d.n*5+j),true);say(SH.HG0[d.n].words[j][0])}if(x.kr.length>=5)return partDone('k');save();render();break}
 case 'rqk':rSend(ds.k);break;
 case 'rq':{const q=x.rq.find(q=>q.p==null);if(!q)break;q.p=+ds.o;const w=getW(q.id);K.rqfb=q.p===q.a?`<p class="ok">✓ ${KO(w.ko)} = ${M(w.ar,w.en)}</p>`:`<p class="no">✗ ${KO(w.ko)} = ${M(w.ar,w.en)}</p>`;if(x.rq.every(q=>q.p!=null)){K.rqfb='';return partDone('a')}save();render();break}
 // 단어장
 case 'wf':K.wf=ds.k;render();break;
 case 'wopen':K.wopen=K.wopen===ds.id?null:ds.id;render();break;
 // 테스트
 case 'tweek':startQuiz('week',mkQs(testIds(),Date.now(),10),{title:'📅 '+X('اختبار الأسبوع','Weekly test')});break;
 case 'tstar':startQuiz('star',mkQs(Object.keys(S.star).filter(getW),Date.now(),10),{title:'⭐ '+X('اختبار النجوم','Starred test')});break;
 case 'qp':{if(T.pick!=null)return;T.pick=+ds.o;const q=T.qs[T.i];if(T.pick===q.a)T.score++;else{T.miss.push(q.id);if(['week','star'].includes(T.kind))srsReview(q.id,false)}render();break}
 case 'qnext':T.pick=null;T.i++;if(T.i>=T.qs.length){T.done=true;if(['week','star'].includes(T.kind)){S.tests=(S.tests||[]).concat({d:today(),k:T.kind,s:T.score,n:T.qs.length}).slice(-30);save()}if(T.kind==='chmake')chalCreate();if(T.kind==='chal')chalFinish()}render();window.scrollTo(0,0);break;
 case 'qquit':T=null;render();break;
 // 게임
 case 'gstart':gStart();break;
 case 'gans':gAnswer(+ds.o);break;
 case 'gquit':if(G){G.on=0;cancelAnimationFrame(G.raf);G=null}render();break;
 case 'chmake':chalMake(ds.g||'');break;
 case 'chshare':chalShare(ds.id);break;
 case 'chtake':chalTake(ds.id);location.hash='#play';render();break;
 case 'rcreate':rCreate(ds.g);break;
 case 'rjoin':rJoin(ds.id);break;
 case 'rleave':rLeave();break;
 case 'rstart':rStart();break;
 case 'ragain':rAgain();break;
 case 'rinv':rInvite();break;
 case 'tans':tAnswer(+ds.o);break;
 case 'tquit':if(TP){cancelAnimationFrame(TP.raf);TP=null}rLeave();break;
 // 랭킹·그룹
 case 'rks':K.rk.scope=ds.k;if(ds.k==='grp'&&!K.rk.g)K.rk.g=(S.groups||[])[0]||'';render();break;
 case 'rkt':K.rk.tab=ds.k;render();break;
 case 'rkg':K.rk.scope='grp';K.rk.g=ds.g;K.rk.tab='s';if(location.hash!=='#rank')location.hash='#rank';else render();break;
 case 'poke':poke(ds.id,ds.n);break;
 case 'pokex':clearPokes();break;
 case 'ginv':groupInvite(ds.g);break;
 case 'gleave':if(confirm(X('هل تريد مغادرة المجموعة؟','Leave this group?').replace(/<[^>]+>/g,'')))groupLeave(ds.g);break;
 case 'gkick':groupLeave(ds.g,ds.id);break;
 case 'appshare':share(APP_EN,X('تعلّم الكورية معي في سلامهي! ١٠ دقائق يوميًا مع الدراما والكيبوب','Learn Korean with me on Salamhae!').replace(/<[^>]+>/g,''),baseUrl());break;
 // 설정
 case 'setlv':S.level=+ds.l;S.pr=null;save();pushBoard();render();break;
 case 'retest':K.ob={st:1};S.guided=false;render();break;
 case 'copycode':navigator.clipboard.writeText(fmtCode(S.code)).then(()=>toast('✓')).catch(()=>{});break;
 case 'usecode':useCode();break;
 case 'nocode':K.pend=null;render();break;
 case 'install':if(instEv){instEv.prompt();instEv=null;render()}break;
 case 'setlang':S.lang=ds.k;save();pushBoard();if(!S.guided&&K.ob.st==='lang')K.ob={st:0};render();window.scrollTo(0,0);break;
 case 'celex':K.cele=false;K.lvup=0;render();break;
 // 처음 시작
 case 'ob1':if(+ds.v){K.ob={st:2,i:0,ok:0};render();setTimeout(()=>say(SH.LTH[0].ko),300)}else{K.ob={st:4,rec:0,why:X('سنبدأ من الحروف خطوة بخطوة. بعد ١٠ أيام تنتقل تلقائيًا إلى المستوى المبتدئ.','We start from the letters. After 10 days you move up automatically.')};render()}break;
 case 'ob2':{const o=K.ob,q=SH.LTH[o.i];if(ds.v===q.ko)o.ok++;o.i++;if(o.i>=4){if(o.ok<3)K.ob={st:4,rec:0,why:X('يبدو أن الأفضل أن تبدأ من الحروف.','Starting from the letters looks best.')};else K.ob={st:3,i:0,sc:{1:0,2:0,3:0}}}else{const nk=SH.LTH[o.i].ko;setTimeout(()=>say(nk),300)}render();break}
 case 'ob3':{const o=K.ob,q=SH.LT[o.i];if(+ds.v===q.a)o.sc[q.l]++;o.i++;if(o.i>=15){const s=o.sc,tot=s[1]+s[2]+s[3];const rec=s[1]<3?1:(s[2]>=3&&s[3]>=3?3:s[2]>=3?2:1);K.ob={st:4,rec,why:X('النتيجة','Score')+` <span dir="ltr">${tot}/15</span>`}}render();break}
 case 'ob4':obFinish(+ds.l);break;
 case 'gnext':{K.gi=(K.gi|0)+1;if(K.gi>=GUIDE.length){K.gi=0;K.gshow=0;if(!S.guided){S.guided=true;save();K.open=null;location.hash='#today';render();if(FB){ensureAccount().then(()=>{pushBoard();handleInv()})}}else render()}else render();window.scrollTo(0,0);break}
 case 'gprev':K.gi=Math.max(0,(K.gi|0)-1);render();break;
 case 'gskip':K.gi=GUIDE.length-1;render();break;
 case 'guide':K.gi=0;K.gshow=1;render();window.scrollTo(0,0);break;
 case 'noop':break;
 case 'tipsreset':S.tips={};save();toast('✓');break;
 case 'tipx':S.tips=S.tips||{};S.tips[ds.k]=1;save();render();break;
 case 'a2open':K.a2=1;K.cele=false;render();break;
 case 'a2close':K.a2=0;render();break;
 case 'a2later':S.a2At=addD(today(),3);save();render();break;
 }
}

/* ---------- 시작 ---------- */
(async()=>{render();
 try{await Promise.race([initFB(),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),15000))])}catch(e){console.warn('Firebase',e)}
 ready=true;if(FB){await ensureAccount();pushBoard();loadBoard(true);loadGroups();loadPokes();handleInv()}render()})();
})();
