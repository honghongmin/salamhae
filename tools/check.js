// 콘텐츠 자동 검사: node tools/check.js
// 형식, 빠진 번역, 같은 레벨 안 중복, 만들기 칩, 대화 문제 정답 범위, 용어집 단어가 대화에 있는지
const fs=require('fs'),path=require('path'),vm=require('vm');
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['hangul.js','content1.js','content2.js','content3.js','content_en.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const SH=ctx.window.SH;let err=0,warn=0;
const E=m=>{err++;console.log('❌ '+m)},Wn=m=>{warn++;console.log('⚠️  '+m)};
const AR=/[؀-ۿ]/,KO=/[가-힣ㄱ-ㆎ]/;
const tok=s=>s.replace(/[.,!?~…]/g,'').split(/\s+/).filter(Boolean);
const chk=(v,re,where)=>{if(typeof v!=='string'||!v.trim())E(where+' 비어 있음');else if(re&&!re.test(v))E(where+' 문자 종류 이상: '+v)};
// 레벨 0
if(SH.HG0.length!==10)E('HG0 10일 아님');
const hgSeen=new Set();
SH.HG0.forEach((d,i)=>{chk(d.t&&d.t[0],AR,`HG0 ${i+1} 제목ar`);chk(d.t&&d.t[1],null,`HG0 ${i+1} 제목en`);
 d.letters.forEach((l,j)=>{chk(l.c,KO,`HG0 ${i+1} 글자${j}`);chk(l.rom,null,`HG0 ${i+1} rom`);chk(l.ar,AR,`HG0 ${i+1} ${l.c} ar`);chk(l.tip&&l.tip[0],AR,`HG0 ${i+1} ${l.c} tip ar`);chk(l.tip&&l.tip[1],null,`HG0 ${i+1} ${l.c} tip en`)});
 if(d.words.length!==5)E(`HG0 ${i+1} 단어 5개 아님`);
 d.words.forEach((w,j)=>{if(w.length!==5)E(`HG0 ${i+1} 단어${j} 칸 수 ${w.length}`);chk(w[0],KO,`HG0 ${i+1} w${j} ko`);chk(w[1],null,'rom');chk(w[2],AR,`HG0 ${w[0]} ar발음`);chk(w[3],AR,`HG0 ${w[0]} 뜻ar`);chk(w[4],null,`HG0 ${w[0]} 뜻en`);if(hgSeen.has(w[0]))E('HG0 중복 '+w[0]);hgSeen.add(w[0])})});
// 레벨테스트
if(SH.LTH.length!==4)E('LTH 4개 아님');SH.LTH.forEach(q=>{if(!q.o.includes(q.ko))E('LTH 정답 없음 '+q.ko);if(new Set(q.o).size!==4)E('LTH 보기 중복 '+q.ko)});
if(SH.LT.length!==15)E('LT 15개 아님');[1,2,3].forEach(l=>{if(SH.LT.filter(q=>q.l===l).length!==5)E('LT 레벨'+l+' 5개 아님')});
SH.LT.forEach(q=>{if(q.o.length!==4||q.a<0||q.a>3)E('LT 형식 '+q.ko);q.o.forEach(o=>{chk(o[0],AR,'LT '+q.ko);chk(o[1],null,'LT en')})});
// 레벨 1~3
for(const L of [1,2,3]){
 const W=SH.W[L],SL=SH.SL[L],WL=SH.WL[L],DL=SH.DL[L],GX=SH.GX[L];
 if(W.length!==50)E(`L${L} 단어 ${W.length}개`);if(SL.length!==30)E(`L${L} 문장 ${SL.length}개`);if(WL.length!==30)E(`L${L} 만들기 ${WL.length}개`);if(DL.length!==10)E(`L${L} 대화 ${DL.length}편`);
 if(!SH.TOPIC[L]||SH.TOPIC[L].length!==10)E(`L${L} 주제 10개 아님`);
 const seenK=new Set(),seenM=new Set();
 W.forEach((w,i)=>{if(w.length!==8)E(`L${L} W${i} 칸 수 ${w.length}`);chk(w[0],KO,`L${L} W${i} ko`);chk(w[1],null,`L${L} ${w[0]} rom`);chk(w[2],AR,`L${L} ${w[0]} ar발음`);chk(w[3],AR,`L${L} ${w[0]} 뜻ar`);chk(w[4],null,`L${L} ${w[0]} 뜻en`);chk(w[5],KO,`L${L} ${w[0]} 예문ko`);chk(w[6],AR,`L${L} ${w[0]} 예문ar`);chk(w[7],null,`L${L} ${w[0]} 예문en`);
  if(seenK.has(w[0]))E(`L${L} 단어 중복 ${w[0]}`);seenK.add(w[0]);if(seenM.has(w[3]))Wn(`L${L} 뜻 중복 ${w[3]}`);seenM.add(w[3])});
 const seenS=new Set();
 SL.forEach((s,i)=>{if(s.length!==4)E(`L${L} SL${i} 칸 수`);chk(s[0],KO,`L${L} SL${i} ko`);chk(s[1],AR,`L${L} SL${i} ar`);chk(s[2],null,`L${L} SL${i} en`);if(L===1&&!s[3])E(`L1 SL${i} 발음 없음`);if(seenS.has(s[0]))E(`L${L} 문장 중복 ${s[0]}`);seenS.add(s[0])});
 const seenB=new Set();
 WL.forEach((b,i)=>{if(b.length!==5)E(`L${L} WL${i} 칸 수`);chk(b[0],AR,`L${L} WL${i} ar`);chk(b[1],KO,`L${L} WL${i} ko`);chk(b[4],null,`L${L} WL${i} en`);
  const t=tok(b[1]);if(t.length<2)Wn(`L${L} WL${i} 칩 ${t.length}개뿐: ${b[1]}`);
  (b[2]||[]).forEach(x=>{if(t.includes(x.replace(/[.,!?]/g,'')))E(`L${L} WL${i} 헷갈리는 칩이 정답에 있음: ${x}`)});
  (b[3]||[]).forEach(a=>{tok(a[0]).forEach(x=>{if(!t.includes(x)&&!(b[2]||[]).includes(x))E(`L${L} WL${i} 다른 정답 칩 없음: ${x}`)})});
  if(seenB.has(b[1]))E(`L${L} 만들기 중복 ${b[1]}`);seenB.add(b[1])});
 DL.forEach((d,i)=>{chk(d.t,AR,`L${L} DL${i} t`);chk(d.k,KO,`L${L} DL${i} k`);if(d.lines.length<6||d.lines.length>10)Wn(`L${L} DL${i} 줄 수 ${d.lines.length}`);
  const all=new Set();d.lines.forEach((l,j)=>{chk(l.s,null,`L${L} DL${i} s`);chk(l.ko,KO,`L${L} DL${i}-${j} ko`);chk(l.ar,AR,`L${L} DL${i}-${j} ar`);chk(l.en,null,`L${L} DL${i}-${j} en`);tok(l.ko).forEach(x=>all.add(x))});
  Object.entries(d.g).forEach(([k,v])=>{if(!all.has(k))E(`L${L} DL${i} 용어집 단어가 대화에 없음: ${k}`);if(!Array.isArray(v)||v.length!==3)E(`L${L} DL${i} 용어집 형식 ${k}`);else{chk(v[1],AR,`L${L} DL${i} g ${k}`);chk(v[2],null,`L${L} DL${i} g ${k} en`)}});
  if(d.q.length!==2)E(`L${L} DL${i} 문제 2개 아님`);d.q.forEach(q=>{chk(q.q,AR,'q');chk(q.qe,null,'qe');chk(q.e,null,'e');if(q.o.length!==4||q.a<0||q.a>3)E(`L${L} DL${i} 문제 형식`)})});
 DL.forEach((d,i)=>d.q.forEach((q,qi)=>{const e=SH.DLE&&SH.DLE[L]&&SH.DLE[L][i]&&SH.DLE[L][i][qi];if(!e||!e.e||!e.o||e.o.length!==q.o.length||e.o.some(x=>!x))E(`L${L} DL${i} 문제${qi} 영어 보기·해설 빠짐`)}));
 const seenG=new Set(W.map(w=>w[0]));GX.forEach(g=>{if(g.length!==3)E(`L${L} GX 형식 ${g}`);chk(g[0],KO,'GX');chk(g[1],AR,'GX '+g[0]);chk(g[2],null,'GX en');if(seenG.has(g[0]))E(`L${L} GX 중복 ${g[0]}`);seenG.add(g[0])});
 console.log(`L${L}: 단어 ${W.length}, 문장 ${SL.length}, 만들기 ${WL.length}, 대화 ${DL.length}, 게임 단어 ${GX.length} (게임 총 ${W.length+GX.length})`);
}
console.log(`L0: 10일, 읽기 단어 ${hgSeen.size}, 글자 ${SH.HG0.reduce((a,d)=>a+d.letters.length,0)}`);
console.log(err?`\n오류 ${err}개, 경고 ${warn}개`:`\n✅ 오류 없음 (경고 ${warn}개)`);process.exit(err?1:0);
