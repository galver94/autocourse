/* AutoCourse engine: the page of every course.
   A course page loads this file and nothing else. It reads course.json beside the page (title, units and the
   lessons each unit holds), then the knowledge set that course names (knowledge/<set>/set.json and one file per
   concept), builds the page and runs it. The pieces it can draw are listed in pieces/README.md. */
{
const ROOT=new URL('..',document.currentScript.src).href;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* interface texts, by the language the knowledge set explains in (set.json "explained_in") */
const STR={
es:{lang:'es',menu:'Lecciones',menuAria:'Menú',slow:'Audio lento',cardAria:'Escuchar la palabra clave',signIn:'Entrar',
  loading:'Cargando audio…',loadFail:'No se pudo cargar el audio. ',retry:'Reintentar',stillLoading:'El audio aún se está cargando…',noVoice:'Este navegador no puede leer en voz alta.',
  warn:'<b>Ojo.</b> ',good:'Bien',bad:'Mal',playDialog:'Escuchar el diálogo',next:'Siguiente: ',reviewAll:'Repaso general',
  practiceLesson:n=>`Practicar la lección ${n}`,reviewUnit:'Repasar la unidad',lessonsPill:'Lecciones',reviewPill:'Repaso',backAria:'Volver',mapAria:'Unidades del curso',
  label:{tone:'Escucha y elige el tono',listen:'Escucha y elige el significado',hear:'Escucha y elige lo que oyes'},
  againAria:'Escuchar otra vez',buildK:'Toca las piezas en orden para traducir',answerAria:'Tu respuesta',check:'Comprobar',pickSay:'Escucha y responde',pickPlain:'Elige la correcta',mistakes:'Repaso de fallos',
  right:'¡Correcto!',wrong:'No exactamente',seeResult:'Ver resultado',cont:'Continuar',
  msgPerfect:'¡Perfecto! Puedes pasar a la siguiente.',msgGood:'Muy bien. Repite los fallos y sigue.',msgAgain:'Vuelve a escuchar la lección y haz otra ronda.',
  statRight:'Aciertos',statAcc:'Precisión',statTime:'Tiempo',summary:'Resumen',sumWords:'Palabras',toReview:'Para repasar, toca y escucha',finish:'Terminar',redo:'Repetir los fallos',again:'Otra ronda',
  best:(a,b)=>`Mejor ronda: ${a} / ${b}`,noRounds:'Aún sin rondas',lesson:n=>`Lección ${n}`,unitReview:'Repaso de la unidad',
  kickLesson:(n,t,i,all)=>`Unidad ${n} · ${t} · Lección ${i} de ${all}`,reviewSum:n=>`Ejercicios mezclados de las ${n} lecciones de esta unidad.`,
  slowShort:'Lento',quit:'Salir de la ronda',close:'Cerrar',saveK:'Entra para guardar tu progreso y seguirlo en cualquier dispositivo',hello:n=>`Hola, ${n}. Tu progreso se guarda en tu cuenta.`,logout:'Salir',skillsH:'Tus destrezas',skill:{oir:'Escuchar',leer:'Leer',escribir:'Escribir',hablar:'Hablar'},soon:'todavía no',
  wordsLine:(a,b,c)=>`Palabras: ${a} practicadas de ${b}, ${c} dominadas`,allCourses:'Cursos',levels:'Niveles',unitN:n=>`Unidad ${n}`,unitsN:n=>`${n} unidades`,crumbAria:'Dónde estás',
  doneOf:(a,b)=>`${a} de ${b} lecciones`,streak:n=>n===1?'1 día seguido':`${n} días seguidos`,streakNone:'Haz hoy una ronda',days:['L','M','X','J','V','S','D']},
zh:{lang:'zh-Hans',menu:'课程',menuAria:'菜单',slow:'慢速',cardAria:'听关键词',signIn:'登录',
  loading:'正在加载声音…',loadFail:'声音加载失败。',retry:'重试',stillLoading:'声音还在加载…',noVoice:'这个浏览器不能朗读。',
  warn:'<b>注意。</b>',good:'对',bad:'错',playDialog:'听对话',next:'下一课：',reviewAll:'总复习',
  practiceLesson:n=>`练习第 ${n} 课`,reviewUnit:'复习本单元',lessonsPill:'课文',reviewPill:'复习',backAria:'返回',mapAria:'课程单元',
  label:{listen:'听，然后选意思',hear:'听，然后选你听到的'},
  againAria:'再听一遍',buildK:'按顺序点词块，翻译这句话',answerAria:'你的答案',check:'检查',pickSay:'听，然后回答',pickPlain:'选出正确的',mistakes:'错题重做',
  right:'答对了！',wrong:'不太对',seeResult:'看结果',cont:'继续',
  msgPerfect:'全对！可以学下一课了。',msgGood:'很好。把错题再做一遍，然后继续。',msgAgain:'再看一遍课文，然后再来一轮。',
  statRight:'答对',statAcc:'正确率',statTime:'用时',summary:'小结',sumWords:'单词',toReview:'点一下，再听一遍',finish:'完成',redo:'重做错题',again:'再来一轮',
  best:(a,b)=>`最好成绩：${a} / ${b}`,noRounds:'还没有练习',lesson:n=>`第 ${n} 课`,unitReview:'单元复习',
  kickLesson:(n,t,i,all)=>`第 ${n} 单元 · ${t} · 第 ${i} 课（共 ${all} 课）`,reviewSum:n=>`本单元 ${n} 课的混合练习。`,
  slowShort:'慢速',quit:'退出练习',close:'关闭',saveK:'登录后保存进度，换设备也能接着学',hello:n=>`${n}，你好。进度已保存到你的账号。`,logout:'退出',skillsH:'你的技能',skill:{oir:'听',leer:'读',escribir:'写',hablar:'说'},soon:'暂时没有',
  wordsLine:(a,b,c)=>`单词：练过 ${a} / ${b}，已掌握 ${c}`,allCourses:'全部课程',levels:'级别',unitN:n=>`第 ${n} 单元`,unitsN:n=>`${n} 个单元`,crumbAria:'当前位置',
  doneOf:(a,b)=>`已完成 ${a} / ${b} 课`,streak:n=>`连续 ${n} 天`,streakNone:'今天做一轮练习',days:['一','二','三','四','五','六','日']}
};

const getJSON=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(`${r.status} ${u}`);return r.json()};
(async()=>{
/* the course, its knowledge set and its lessons; a lesson that cannot be read is left out and the rest still runs */
let C,S,KB;
try{
  C=await getJSON('course.json');
  KB=`${ROOT}knowledge/${C.knowledge}/`;
  S=await getJSON(KB+'set.json');
  const ids=C.units.flatMap(u=>u.lessons);
  const got=await Promise.all(ids.map(id=>getJSON(`${KB}lessons/${id}.json`).catch(e=>(console.warn('lesson left out:',id,e),null))));
  const by=Object.fromEntries(ids.map((id,i)=>[id,got[i]]));
  C.units=C.units.map(u=>({id:u.id,title:u.title,lessons:u.lessons.map(id=>by[id]).filter(Boolean)})).filter(u=>u.lessons.length);
  if(!C.units.length)throw new Error('no concept could be read');
}catch(e){
  console.error(e);
  document.body.insertAdjacentHTML('afterbegin','<p style="padding:24px;font:16px system-ui">No se pudo cargar el curso. · 课程加载失败。 <button onclick="location.reload()">↻</button></p>');
  return;
}
const T=STR[S.explained_in]||STR.es,CJK=S.script==='cjk',K=C.store,JOIN=CJK?'':' ';
/* small drawings: the speaker, the way back, the way on, the sign to repeat, the star, the cross, the sound as bars, the list, right and wrong */
const SVG=(d,w=2.4)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const CHEV=SVG('M15 5l-7 7 7 7',2.6),ARROW=SVG('M5 12h13M12 5l7 7-7 7'),REDO=SVG('M19.5 12a7.5 7.5 0 1 1-2.6-5.7M17.5 2.5v4.3h-4.3'),STARI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z" fill="currentColor"/></svg>';
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#a3a3a3"/><path d="M8 8l8 8M16 8l-8 8" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/></svg>';
const WAVE='<svg viewBox="0 0 90 24" aria-hidden="true">'+[6,12,18,10,22,14,8,18,24,12,16,8,20,10,14,22,12,6,16,10,18,8,12].map((h,i)=>`<rect x="${i*4}" y="${12-h/2}" width="2" height="${h}" rx="1" fill="currentColor"/>`).join('')+'</svg>';
const LIST='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="3.6" cy="6" r="1.7" fill="currentColor"/><circle cx="3.6" cy="12" r="1.7" fill="currentColor"/><circle cx="3.6" cy="18" r="1.7" fill="currentColor"/></svg>';
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.3 3.3L17 9" fill="none" stroke="#10261a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 8l8 8M16 8l-8 8" stroke="#2a1010" stroke-width="2.6" stroke-linecap="round"/></svg>';
/* the flag of the language learnt (set.json "teaches"), round, in the top bar */
const STAR='0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309';
const FLAGS={es:'<rect width="100" height="100" fill="#f1bf00"/><rect width="100" height="25" fill="#aa151b"/><rect y="75" width="100" height="25" fill="#aa151b"/>',
  zh:`<rect width="100" height="100" fill="#de2910"/>${[[35,37,0,17],[61,19,24,6],[72,31,46,6],[72,47,0,6],[61,59,24,6]].map(([x,y,r,s])=>`<polygon points="${STAR}" fill="#ffde00" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`).join('')}`};
const FLAG=FLAGS[S.teaches]?`<svg class="flag" viewBox="0 0 100 100" aria-hidden="true">${FLAGS[S.teaches]}</svg>`:'';
document.documentElement.lang=T.lang;document.title=C.title;document.body.classList.toggle('latin',!CJK);
/* the page: the top bar (and, during a round, the bar of the round in its place), the menu and the sign-in box that drop from it, and one section per view */
document.body.insertAdjacentHTML('afterbegin',`<header class="top">
<div class="bar"><a class="brand" href="../../" aria-label="AutoCourse: ${T.allCourses}">AUTO<b>COURSE</b></a><span class="vr"></span><span class="grow"></span>${FLAG}<span id="acct"></span><button id="nav" aria-label="${T.menuAria}" aria-expanded="false" aria-controls="menu">${LIST}</button></div>
<div class="rbar"><button id="quit" aria-label="${T.quit}">${X}</button><div class="prog"><i id="rprog"></i></div><span class="cnt" id="rcnt"></span><button class="slow" aria-pressed="false" aria-label="${T.slow}">${T.slowShort}</button></div>
<p id="status" role="status"></p>
</header>
<div id="menu" hidden><button class="mback" aria-label="${T.close}"></button><nav class="mlist" aria-label="${T.menuAria}"></nav></div>
<div id="signbox" hidden><button class="mback" aria-label="${T.close}"></button><div class="sbox"><p>${T.saveK}</p><div id="gbtn"></div></div></div>
<main>
<section id="home" hidden></section>
<section id="levels" hidden></section>
<section id="unit" hidden></section>
<section id="learn" hidden></section>
<section id="practice" hidden></section>
</main>
<footer class="foot">${esc(S.sound_note)}</footer>
`);

const U=C.units,L=[];
U.forEach((u,i)=>{u.n=i+1;for(const l of u.lessons){l.u=u;l.n=L.length+1;L.push(l)}});
const LB=Object.fromEntries(L.map(l=>[l.id,l])),UB=Object.fromEntries(U.map(u=>[u.id,u]));
/* the levels of a course (course.json "tree"): a level holds groups ("sub") or units, and a group holds units. G is the list of
   those that hold units, in order, each with the level above it. A course with no tree is one group with every unit;
   a unit the tree forgets joins the last group */
const G=[];
for(const n of C.tree||[])for(const g of n.sub||[n]){const us=(g.units||[]).map(id=>UB[id]).filter(Boolean);if(us.length)G.push({id:g.id,title:g.title,up:g===n?null:n,units:us})}
const TREE=G.length>0;
if(!TREE)G.push({id:'',title:C.title,up:null,units:[...U]});
for(const g of G)for(const u of g.units)u.g=g;
for(const u of U)if(!u.g){u.g=G[G.length-1];u.g.units.push(u)}
for(const g of G)g.lessons=g.units.flatMap(u=>u.lessons);
const GB=Object.fromEntries(G.map(g=>[g.id,g]));
const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* pinyin: colour each syllable by its tone */
const V='aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ';
const SYL=new RegExp(`(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[${V}]+(?:ng(?![${V}])|n(?![${V}])|r(?![${V}]))?`,'giu');
const MARKS=['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'];
const toneOf=s=>{s=s.toLowerCase();for(let t=0;t<4;t++)for(const c of MARKS[t])if(s.includes(c))return t+1;return 5};
const pinyin=s=>{let o='',last=0;for(const m of s.matchAll(SYL)){o+=esc(s.slice(last,m.index))+`<span class="t${toneOf(m[0])}">${esc(m[0])}</span>`;last=m.index+m[0].length}return `<span class="py">${o}${esc(s.slice(last))}</span>`};
const VM={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
const mark=(b,t)=>{let i=b.indexOf('a');if(i<0)i=b.indexOf('e');if(i<0)i=b.indexOf('ou');if(i<0)for(let j=b.length-1;j>=0;j--)if('iouü'.includes(b[j])){i=j;break}return b.slice(0,i)+VM[b[i]][t-1]+b.slice(i+1)};
const CONT={1:'M10 6L90 6',2:'M10 30L90 6',3:'M10 42C35 62 55 62 90 18',4:'M10 6L90 54',5:'M42 30L58 30'};
const TD={1:'alto y sostenido',2:'sube',3:'baja y vuelve a subir',4:'cae fuerte'};
const contour=t=>`<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">${[6,18,30,42,54].map(y=>`<path d="M0 ${y}H100" class="gl"/>`).join('')}<path d="${CONT[t]}" class="ct" style="stroke:var(--t${t})"/></svg>`;

/* the reading slot: pinyin coloured by tone, or a plain pronunciation hint (or nothing) */
const py=S.reading==='pinyin'?pinyin:s=>s?`<span class="py">${esc(s)}</span>`:'';

/* every text -> its reading, for feedback lines */
const PY={};
const vocabOf=l=>l.secs.flatMap(s=>s.b.filter(b=>b.t==='vocab').flatMap(b=>b.items));

/* ELEMENTS AND THE LEARNER'S GRAPH
   A lesson is a file; a concept is one of its sections, named <lesson id>/<section id>; a word is an item of a word list. The relations are read from the lessons:
   a lesson has concepts, a concept has words. The learner is one more element: for every word, concept and lesson the browser keeps
   how many answers were right and wrong in each skill. The skills: oir (listening), leer (reading), escribir (writing).
   hablar (speaking) is named and stays empty: no exercise can hear the learner yet.
   Kept under <store>-user: {v, skills:{skill:[right,wrong]}, words|concepts|lessons:{id:{skill:[right,wrong], t:last day}}}. */
const WORDS=new Map();
L.forEach(l=>{l.practice.forEach(q=>{q.l=l.id});l.secs.forEach((s,i)=>{s.cid=l.id+'/'+s.id;s.words=[];
  s.b.filter(b=>b.t==='vocab').forEach(b=>b.items.forEach(it=>{let w=WORDS.get(it[0]);if(!w)WORDS.set(it[0],w={t:it[0],lesson:l.id,it});s.words.push(it[0])}))})});
const normW=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const WKEYS=[...WORDS.keys()].map(t=>({t,n:CJK?t:normW(t)})).filter(k=>k.n).sort((a,b)=>b.n.length-a.n.length),WMAX=WKEYS.length?WKEYS[0].n.length:0;
/* the words of the set found in a text: the longest first, each stretch of text counted once */
function wordsIn(text){
  const out=new Set();if(!text)return [];
  if(CJK){for(let i=0;i<text.length;){let n=Math.min(WMAX,text.length-i);while(n>0&&!WORDS.has(text.substr(i,n)))n--;if(n){out.add(text.substr(i,n));i+=n}else i++}}
  else{let s=' '+normW(text)+' ';for(const k of WKEYS){const n=' '+k.n+' ';if(s.includes(n)){out.add(k.t);s=s.split(n).join('  ')}}}
  return [...out];
}
const SKILLS=['oir','leer','escribir'];
const skillOf=q=>q.k==='build'?'escribir':q.k==='listen'||q.k==='hear'||q.k==='tone'||q.say?'oir':'leer';
/* what an exercise tests, in the language learnt: the text heard, the sentence built, or the right option with its question */
const textOf=q=>q.k==='build'?q.to:q.k==='tone'?q.zh:q.it?q.it[0]:q.say||[q.q,...[q.opts[0]].flat()].join(' ');
const userGraph=()=>store.get(K+'-user',{v:1,skills:{},words:{},concepts:{},lessons:{}});
const emptyGraph=()=>({v:1,skills:{},words:{},concepts:{},lessons:{}});
function count(g,q,ok,ws,l){
  const sk=skillOf(q),i=ok?0:1,d=day(),bump=(o,k)=>{const e=o[k]||(o[k]={});(e[sk]||(e[sk]=[0,0]))[i]++;e.t=d};
  (g.skills[sk]||(g.skills[sk]=[0,0]))[i]++;
  ws.forEach(w=>bump(g.words,w));
  if(l){bump(g.lessons,l.id);l.secs.filter(s=>s.words.some(w=>ws.includes(w))).forEach(s=>bump(g.concepts,s.cid))}
}
/* an answer goes into the graph and into what the server has not taken yet; it gives back the words it counted */
function learn(q,ok){
  const ws=wordsIn(textOf(q)),l=LB[q.l||(ws[0]&&WORDS.get(ws[0]).lesson)];
  for(const k of ['-user','-sync']){const g=store.get(K+k,emptyGraph());count(g,q,ok,ws,l);store.set(K+k,g)}
  pushSoon();
  return ws;
}

/* THE ACCOUNT
   Where the site has its /api (the Cloudflare address) a learner may sign in with Google; the graph and the progress are then kept
   on the server too and follow the learner to any device. Without an account, or where there is no /api, all works as before.
   <store>-sync: answers the server has not taken yet. <store>-sending: those on their way. <store>-acct: whose data this browser holds. */
let ME=null,CID='',GSI=null,syncing=null,syncT=0;
const OWN=['-user','-sync','-sending','-best','-days','-pos','-acct'];
const api=async(path,body)=>{const r=await fetch('/api/'+path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});if(!r.ok)throw new Error(r.status);return r.json()};
function addGraph(g,p){
  for(const [s,v] of Object.entries(p.skills||{})){const x=g.skills[s]||(g.skills[s]=[0,0]);x[0]+=v[0];x[1]+=v[1]}
  for(const k of ['words','concepts','lessons'])for(const [id,e] of Object.entries(p[k]||{})){const t=g[k][id]||(g[k][id]={});
    for(const [s,v] of Object.entries(e)){if(s==='t'){if(!t.t||v>t.t)t.t=v}else{const x=t[s]||(t[s]=[0,0]);x[0]+=v[0];x[1]+=v[1]}}}
  return g;
}
const ratio=b=>b[0]/b[1];
function sync(){
  if(!ME)return Promise.resolve();
  return syncing||(syncing=(async()=>{
    /* what is sent leaves the pending pile first, so answers given meanwhile are not sent twice nor lost */
    const sending=addGraph(store.get(K+'-sending',emptyGraph()),store.get(K+'-sync',emptyGraph()));
    store.set(K+'-sending',sending);localStorage.removeItem(K+'-sync');
    const r=await api('graph?store='+K,{inc:sending,best:store.get(K+'-best',{}),days:store.get(K+'-days',[]),pos:store.get(K+'-pos',null)});
    localStorage.removeItem(K+'-sending');
    store.set(K+'-user',addGraph(r.graph,store.get(K+'-sync',emptyGraph())));
    const best=store.get(K+'-best',{});for(const [k,v] of Object.entries(r.best))if(!best[k]||ratio(v)>=ratio(best[k]))best[k]=v;store.set(K+'-best',best);
    store.set(K+'-days',[...new Set([...r.days,...store.get(K+'-days',[])])].sort().slice(-400));
    if(!store.get(K+'-pos',null)&&r.pos)store.set(K+'-pos',r.pos);
  })().finally(()=>{syncing=null}));
}
const pushSoon=()=>{if(!ME)return;clearTimeout(syncT);syncT=setTimeout(()=>sync().catch(()=>{}),4000)};
/* this browser holds one learner's data: another learner signing in starts from the server's, not from what was here */
async function enter(user){
  const held=store.get(K+'-acct',null);
  if(held&&held!==user.id)OWN.forEach(k=>localStorage.removeItem(K+k));
  ME=user;store.set(K+'-acct',user.id);
  await sync().catch(()=>{});
  signbox(false);accountUI();
  if(cur.v==='home')renderHome();else if(cur.v==='unit')renderUnit(cur.u);
}
async function account(){
  let me;try{me=await api('me')}catch{return}
  CID=me.client_id||'';
  if(me.user)await enter(me.user);else accountUI();
}
const gsi=()=>GSI||(GSI=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client?hl='+T.lang;s.async=true;s.onload=ok;s.onerror=no;document.head.append(s)})
  .then(()=>google.accounts.id.initialize({client_id:CID,callback:async r=>{try{await enter((await api('session',{credential:r.credential})).user)}catch{}}})));
/* the account's place in the top bar: a button to sign in (it opens the sign-in box) or the learner's picture; the way out is in the menu */
function accountUI(){
  if(!CID)return;
  $('#acct').innerHTML=ME?(ME.picture?`<img class="ava" src="${esc(ME.picture)}" alt="${esc(ME.name||'')}" referrerpolicy="no-referrer">`:`<span class="ava">${esc(((ME.name||'').trim()[0]||'?').toUpperCase())}</span>`)
    :`<button class="sgn" id="signin" aria-expanded="false" aria-controls="signbox"><span>${T.signIn}</span></button>`;
}
async function logout(){
  await sync().catch(()=>{});
  try{await api('logout',{})}catch{return}
  OWN.forEach(k=>localStorage.removeItem(K+k));location.reload();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)sync().catch(()=>{})});
/* a word counts as known after three right answers, with more right than wrong */
const known=e=>{const r=SKILLS.reduce((n,s)=>n+(e[s]?e[s][0]:0),0),w=SKILLS.reduce((n,s)=>n+(e[s]?e[s][1]:0),0);return r>=3&&r>w};
function skillsHTML(){
  const g=userGraph(),ws=Object.values(g.words);if(!Object.keys(g.skills).length)return '';
  const row=(s,v)=>{const n=v?v[0]+v[1]:0,p=n?Math.round(v[0]/n*100):0;return `<div class="skr${n?'':' off'}"><span>${T.skill[s]}</span><div class="prog"><i style="width:${p}%"></i></div><b>${n?p+' %':s==='hablar'?T.soon:'—'}</b></div>`};
  return `<section class="panel sk"><h2>${T.skillsH}</h2>${SKILLS.map(s=>row(s,g.skills[s])).join('')}${row('hablar')}<p>${T.wordsLine(ws.length,WORDS.size,ws.filter(known).length)}</p></section>`;
}
for(const l of L)for(const s of l.secs)for(const b of s.b)for(const i of [...(b.t==='snd'?b.items.flatMap(r=>r[2]):b.items||[]),...(b.lines||[]).map(x=>x.slice(1))])PY[i[0]]=i[1];

/* audio: one base64 MP3 bundle per concept marked "audio": true, decoded to blob URLs on first play;
   when set.json names a voice, any text without a recording is read by the device's own voice */
const AUD={},URLS={},LOADS={},GOT={};
const st=$('#status'),A=new Audio();
let slow=store.get(K+'-slow',false),onEl=null,stopPrev=null,dlgTok=0,needTok=0;
for(const b of document.querySelectorAll('.slow'))b.setAttribute('aria-pressed',slow);
function load(n){
  if(LOADS[n])return LOADS[n];
  return LOADS[n]=(async()=>{
    const r=await fetch(`${KB}audio/${n}.json`);if(!r.ok)throw new Error(r.status);
    const rd=r.body.getReader(),parts=[];let got=0;
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;GOT[n]=got;st.textContent=`${T.loading} ${Object.values(GOT).reduce((a,b)=>a+b,0)>>10} KB`}
    const buf=new Uint8Array(got);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}
    Object.assign(AUD,JSON.parse(new TextDecoder().decode(buf)));
  })().catch(e=>{delete LOADS[n];throw e});
}
function need(ns){ns=ns.filter(n=>LB[n].audio);if(!ns.length){st.textContent='';return Promise.resolve(true)}
  const me=++needTok;st.textContent=T.loading;
  return Promise.all(ns.map(load)).then(()=>{if(me===needTok)st.textContent='';return true},()=>{if(me===needTok)st.innerHTML=`${T.loadFail}<button id="retry">${T.retry}</button>`;return false})}
function url(k){if(URLS[k])return URLS[k];const b=AUD[k];if(!b)return null;const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return URLS[k]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}))}
const SS=S.voice&&window.speechSynthesis||null;let VOICE=null;
const pickVoice=()=>{const v=SS.getVoices(),p=new RegExp('^'+S.voice.slice(0,2)+'[-_]','i');VOICE=v.find(x=>x.lang===S.voice)||v.find(x=>p.test(x.lang))||null};
if(SS){pickVoice();if(SS.addEventListener)SS.addEventListener('voiceschanged',pickVoice)}
function speak(k,el){
  if(!SS){st.textContent=T.noVoice;return Promise.resolve(false)}
  const u=new SpeechSynthesisUtterance(k.replace(/^B\|/,'').replace(/\s*[\/·→]\s*/g,', '));
  u.lang=VOICE?VOICE.lang:S.voice;if(VOICE)u.voice=VOICE;u.rate=slow?.6:.9;
  SS.cancel();A.pause();
  if(el){el.classList.add('on');onEl=el}
  return new Promise(res=>{
    const done=ok=>{u.onend=u.onerror=null;stopPrev=null;if(el)el.classList.remove('on');if(onEl===el)onEl=null;res(ok)};
    stopPrev=()=>{SS.cancel();done(false)};u.onend=()=>done(true);u.onerror=()=>done(false);
    SS.speak(u);
  });
}
function play(k,el){
  if(stopPrev)stopPrev();
  stopNum();
  const u=url(k);
  if(!u){if(S.voice)return speak(k,el);st.textContent=T.stillLoading;return Promise.resolve(false)}
  A.pause();A.src=u;A.defaultPlaybackRate=A.playbackRate=slow?.7:1;
  if(el){el.classList.add('on');onEl=el}
  return new Promise(res=>{
    const done=ok=>{A.onended=A.onerror=null;stopPrev=null;if(el)el.classList.remove('on');if(onEl===el)onEl=null;res(ok)};
    stopPrev=()=>done(false);A.onended=()=>done(true);A.onerror=()=>done(false);
    A.play().catch(()=>done(false));
  });
}
async function playAll(btn){const my=++dlgTok;for(const el of btn.parentNode.querySelectorAll('.dl')){const ok=await play(el.dataset.k,el);if(!ok||my!==dlgTok)break;await sleep(350);if(my!==dlgTok)break}}

/* any number 0…999 999 999 999 -> hanzi and pinyin; its audio is stitched from recorded chunks (audio/nums.json) */
const DG='零一二三四五六七八九',DP=['líng','yī','èr','sān','sì','wǔ','liù','qī','bā','jiǔ'];
const fmtNum=s=>s.length<5?s:s.replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const tk=(zh,p,ty,v,g)=>({zh,p,ty,v,g});
function grp(v,lead,g){
  const d=[Math.floor(v/1000),Math.floor(v/100)%10,Math.floor(v/10)%10,v%10],out=[];let gap=false;
  d.forEach((x,i)=>{
    if(!x){if(out.length)gap=true;return}
    if(gap){out.push(tk('零','líng','zero',0,g));gap=false}
    const first=lead&&!out.length;
    if(i===0)out.push(x===1?tk('一千','yìqiān','th',1000,g):x===2?tk('两千','liǎngqiān','th',2000,g):tk(DG[x]+'千',DP[x]+'qiān','th',x*1000,g));
    else if(i===1)out.push(x===1?tk('一百','yìbǎi','hu',100,g):x===2?(first?tk('两百','liǎngbǎi','hu',200,g):tk('二百','èrbǎi','hu',200,g)):tk(DG[x]+'百',DP[x]+'bǎi','hu',x*100,g));
    else if(i===2)out.push(x===1&&first?tk('十','shí','te',10,g):tk(DG[x]+'十',DP[x]+'shí','te',x*10,g));
    else out.push(tk(DG[x],DP[x],'un',x,g));
  });
  return out;
}
function toZh(n){
  if(!n)return [tk('零','líng','zero',0,2)];
  const out=[];let gap=false;
  [[Math.floor(n/1e8),'亿','yì',1e8],[Math.floor(n/1e4)%1e4,'万','wàn',1e4],[n%1e4,'','',1]].forEach(([v,u,up,m],g)=>{
    if(!v){if(out.length)gap=true;return}
    if(out.length&&(gap||v<1000))out.push(tk('零','líng','zero',0,g));
    gap=false;
    if(u&&v<3)out.push(tk((v===1?'一':'两')+u,(v===1?'yí':'liǎng')+up,'big',v*m,g));
    else{out.push(...grp(v,!out.length,g));if(u)out.push(tk(u,up,'unit',m,g))}
  });
  return out;
}
/* tens and units are written together (wǔshíliù, shí'èr); everything else is spaced */
const numPy=t=>t.reduce((s,x,i)=>!i?x.p:t[i-1].ty==='te'&&x.ty==='un'?s+(/^[aeoāáǎàēéěèōóǒò]/.test(x.p)?"'":'')+x.p:s+' '+x.p,'');
/* recorded chunks: hundreds+tens as one take (三百五十), a lone 一十 as 一 + 十, else one take per token */
function numChunks(t){const k=[];for(let i=0;i<t.length;i++){const x=t[i],y=t[i+1];
  if(x.ty==='hu'&&y&&y.ty==='te'){k.push(x.zh+y.zh);i++}else if(x.zh==='一十')k.push('一','十');else k.push(x.zh)}return k}
function numHtml(n){
  const t=toZh(n),gs=[];
  for(const x of t){const g=gs[gs.length-1];if(g&&g.g===x.g)g.t.push(x);else gs.push({g:x.g,t:[x]})}
  const lab=x=>x.ty==='zero'?(n?'hueco':'0'):(x.ty==='unit'?'× ':'')+fmtNum(String(x.v));
  const chip=x=>`<span class="nt"><span class="hz">${esc(x.zh)}</span>${py(x.p)}<span class="es">${lab(x)}</span></span>`;
  return `<p class="nfig">${fmtNum(String(n))}</p><p class="hz nzh">${t.map(x=>x.zh).join('')}</p><p class="npy">${py(numPy(t))}</p><div class="ntok${gs.length<2?' one':''}">${gs.map(g=>`<span class="ng">${g.t.map(chip).join('')}</span>`).join('')}</div>`;
}
function numShow(){
  const i=$('#nIn'),o=$('#nOut'),b=$('#nPlay');if(!i)return null;
  const s=i.value.replace(/[\s.,' ]/g,'');
  if(!/^\d{1,12}$/.test(s)){o.innerHTML='<p class="note">Escribe solo cifras, de 0 a 999 999 999 999.</p>';b.disabled=true;return null}
  b.disabled=false;o.innerHTML=numHtml(+s);return +s;
}
let AC=null,NUMS=null,numSrc=[],numTok=0;const NBUF={};
const loadNums=()=>NUMS||(NUMS=fetch(KB+'audio/nums.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{NUMS=null;throw e}));
/* drop the silence the voice leaves before and after each take, keeping a short pad */
function trimBuf(b){
  const d=b.getChannelData(0),th=.015,sr=b.sampleRate;let s=0,e=d.length-1;
  while(s<e&&Math.abs(d[s])<th)s++;while(e>s&&Math.abs(d[e])<th)e--;
  s=Math.max(0,s-Math.round(.04*sr));e=Math.min(d.length,e+Math.round(.06*sr));
  const o=AC.createBuffer(b.numberOfChannels,e-s,sr);
  for(let c=0;c<b.numberOfChannels;c++)o.copyToChannel(b.getChannelData(c).subarray(s,e),c);
  return o;
}
async function numBuf(k,raw){
  if(NBUF[k])return NBUF[k];
  const s=atob(raw[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  return NBUF[k]=trimBuf(await AC.decodeAudioData(u.buffer));
}
function stopNum(){numTok++;for(const s of numSrc)try{s.stop()}catch{}numSrc=[];const b=$('#nPlay');if(b)b.classList.remove('on')}
async function playNum(keys,btn){
  if(stopPrev)stopPrev();stopNum();dlgTok++;const my=numTok;
  AC=AC||new AudioContext();if(AC.state==='suspended')AC.resume();
  btn.classList.add('on');
  try{
    const raw=await loadNums(),bufs=[];
    for(const k of keys)bufs.push(await numBuf(k,raw));
    if(my!==numTok)return;
    let t=AC.currentTime+.05;const gap=slow?.22:.03;
    for(const b of bufs){const s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(t);t+=b.duration+gap;numSrc.push(s)}
    numSrc[numSrc.length-1].onended=()=>{if(my===numTok){numSrc=[];btn.classList.remove('on')}};
  }catch{if(my===numTok){btn.classList.remove('on');st.textContent='No se pudo cargar el audio de los números.'}}
}

/* learn view */
const it=(k,zh,p,es,cls='')=>`<button class="it ${cls}" data-k="${esc(k)}"><span class="hz">${esc(zh)}</span>${p?py(p):''}${es?`<span class="es">${esc(es)}</span>`:''}</button>`;
const items=a=>a.map(i=>it(i[0],...i)).join('');
const B={
  note:b=>`<p class="note">${fmt(b.x)}</p>`,
  warn:b=>`<div class="warn"><p>${T.warn}${fmt(b.x)}</p>${b.items?`<div class="row">${items(b.items)}</div>`:''}</div>`,
  vocab:b=>`<div class="voc">${items(b.items)}</div>`,
  ex:b=>`<div class="exs">${items(b.items)}</div>`,
  tones:b=>`<div class="tones">${b.items.map(([zh,p,es,t,d])=>`<button class="it tone" data-k="${esc(zh)}">${contour(t)}<span class="hz">${esc(zh)}</span>${py(p)}<span class="es">${esc(es)}</span><span class="d">${t<5?t+'.º tono':'Tono neutro'}. ${esc(d)}</span></button>`).join('')}</div>`,
  tgrid:b=>`<div class="tg">${b.rows.flat().map(([zh,p])=>it(zh,zh,p,'')).join('')}</div>`,
  wrong:b=>`<div class="wr"><div><p class="lab ok">${T.good}</p>${it(b.good[0],...b.good)}</div><div class="bad"><p class="lab no">${T.bad}</p><span class="hz">${esc(b.bad[0])}</span><span class="es">${esc(b.bad[1])}</span></div></div>`,
  snd:b=>`<div class="snd">${b.items.map(([l,x,ex])=>`<div class="sr"><p class="sl">${esc(l)}</p><p class="sx">${fmt(x)}</p><div class="row">${items(ex)}</div></div>`).join('')}</div>`,
  nums:()=>`<div class="nconv"><label for="nIn">Escribe un número</label><div class="nrow"><input id="nIn" inputmode="numeric" autocomplete="off" spellcheck="false" value="2026"><button class="btn pri" id="nPlay">${ICON}Escuchar</button></div><div class="chips">${['15','108','2026','10050','3000000'].map(v=>`<button data-num="${v}">${fmtNum(v)}</button>`).join('')}</div><div class="nout" id="nOut" aria-live="polite"></div></div>`,
  dialog:b=>`<div><button class="btn pall">${ICON}${T.playDialog}</button><div class="dlg">${b.lines.map(([s,zh,p,es])=>`<button class="it dl" data-k="${esc((s==='B'?'B|':'')+zh)}"><span class="sp s${s}">${s}</span><span><span class="hz">${esc(zh)}</span>${py(p)}<span class="es">${esc(es)}</span></span></button>`).join('')}</div></div>`
};
const nextBtn=l=>L[l.n]?`<button class="btn" data-lesson="${L[l.n].id}">${T.next}${esc(L[l.n].title)}</button>`:`<button class="btn" data-review="">${T.reviewAll}</button>`;
/* a lesson's page: the way back to its unit, the summary in a banner, the key word to hear, the sections numbered, and a bar to practise */
function renderLearn(l){
  const [zh,p,es]=l.key;
  $('#learn').innerHTML=`<div class="col">${crumbs(l.u.g,l.u,l)}<div class="uhd"><button class="chev" data-unit="${l.u.id}" aria-label="${T.backAria}: ${esc(l.u.title)}">${CHEV}</button><h1>${esc(l.title)}</h1><button class="slow" aria-pressed="${slow}" aria-label="${T.slow}">${T.slowShort}</button></div>
<div class="banner"><small>${esc(T.kickLesson(l.u.n,l.u.title,l.n,L.length))}</small><p>${esc(l.sum)}</p></div>
<div class="kwbox"><div class="kw"><button class="big" data-play="${esc(zh)}" aria-label="${T.cardAria}">${ICON}</button><button class="bub snd" id="card" data-k="${esc(zh)}">${py(p)}<span class="hz"${CJK?'':` lang="${S.teaches}"`}>${esc(zh)}</span><span class="es">${esc(es)}</span></button></div>
<p class="best">${bestTxt(l.id)}</p>${S.reading==='pinyin'?`<p class="legend">Color del tono: <b class="t1">1.º alto</b><b class="t2">2.º sube</b><b class="t3">3.º baja-sube</b><b class="t4">4.º cae</b><b class="t5">neutro</b></p>`:''}</div>
${l.secs.map((s,i)=>`<section class="sec" id="sec${i}"><h2>${i+1}. ${esc(s.h)}</h2>${s.b.map(b=>B[b.t](b)).join('')}</section>`).join('')}
<div class="sec"><div class="acts col2">${l.u.lessons.at(-1)===l?`<button class="btn" data-review="${l.u.id}">${T.reviewUnit}</button>`:''}${nextBtn(l)}</div></div></div>
<div class="footbar"><button class="pillb" data-mode="practice">${T.practiceLesson(l.n)}</button></div>`;
  numShow();
}

/* practice: the learner chooses, presses the check button, and the answer comes up in a sheet */
let round=null;
const distinct=(pool,n,key,ex)=>{const seen=new Set(ex.filter(Boolean)),out=[];for(const x of shuffle(pool)){const ks=key(x).filter(Boolean);if(ks.some(k=>seen.has(k)))continue;ks.forEach(k=>seen.add(k));out.push(x);if(out.length===n)break}return out};
function startRound(list,gesture,redo){
  const ls=lessonsOf(cur);
  if(!list){const voc=ls.flatMap(vocabOf),na=voc.length>=4?3:0;list=shuffle([...shuffle(ls.flatMap(l=>l.practice)).slice(0,12-na),...shuffle(ls.flatMap(l=>vocabOf(l).map(x=>[x,l.id]))).slice(0,na).map(([x,lid],i)=>({k:i%2?'hear':'listen',it:x,pool:voc,l:lid}))])}
  /* words: every word met in the round, false once it was in a missed answer; t0: when the round began */
  round={items:list,i:0,score:0,wrong:[],words:new Map(),t0:Date.now(),redo:!!redo};
  document.body.classList.remove('ended');renderQ(gesture);
}
function prep(q){
  if(q.k==='tone')return {...q,audio:q.zh,opts:shuffle([1,2,3,4]).map(t=>({t,ok:t===q.tone}))};
  if(q.k==='pick')return {...q,audio:q.say,opts:shuffle(q.opts.map((o,i)=>({o,ok:i===0})))};
  if(q.k==='listen')return {...q,audio:q.it[0],opts:shuffle([q.it,...distinct(q.pool,3,x=>[x[0],x[2]],[q.it[0],q.it[2]])].map(x=>({o:x[2],ok:x===q.it})))};
  if(q.k==='hear')return {...q,audio:q.it[0],opts:shuffle([q.it,...distinct(q.pool,3,x=>[x[0],x[1]],[q.it[0],q.it[1]])].map(x=>({o:[x[0],x[1]],ok:x===q.it})))};
  return {...q,bank:shuffle([...q.tiles,...(q.extra||[])]),placed:[]};
}
/* an option is short when a square card holds it: a tone, or a word of a few letters; short options go two by two, long ones in a list */
const short=(q,o)=>{if(q.k==='tone')return true;const s=Array.isArray(o.o)?o.o[0]:String(o.o);return s.length<=(/[㐀-鿿]/.test(s)?4:11)};
const optHtml=(q,o)=>q.k==='tone'?`${contour(o.t)}<span>${py(mark(q.base,o.t))}<span class="es">${o.t}.º tono</span></span>`:Array.isArray(o.o)?`<span><span class="hz">${esc(o.o[0])}</span>${py(o.o[1])}</span>`:`<span>${esc(o.o)}</span>`;
const LABEL=T.label;
function renderQ(gesture){
  const r=round;if(r.i>=r.items.length)return renderEnd();
  const q=r.q=prep(r.items[r.i]);r.done=false;r.sel=null;
  $('#rprog').style.width=`${r.i/r.items.length*100}%`;$('#rcnt').textContent=`${r.i+1} / ${r.items.length}`;
  const build=q.k==='build';
  const body=build
    ?`<p class="src">${esc(q.from)}</p><div class="ans" id="ans" aria-label="${T.answerAria}"></div><div class="bank" id="bank"></div>`
    :`<div class="stim">${q.audio?`<button class="big" data-play="${esc(q.audio)}" aria-label="${T.againAria}">${ICON}</button>`:''}${q.k==='pick'?`<p class="bub${q.audio?' snd':''}">${esc(q.q)}</p>`:`<button class="bub snd wave" data-play="${esc(q.audio)}" aria-label="${T.againAria}">${WAVE}</button>`}</div><div class="opts${q.opts.length%2===0&&q.opts.every(o=>short(q,o))?' g2':''}">${q.opts.map((o,i)=>`<button class="opt" data-o="${i}" aria-pressed="false">${optHtml(q,o)}</button>`).join('')}</div>`;
  $('#practice').innerHTML=`<div class="quiz" id="quiz">${r.redo?`<p class="mrev">${T.mistakes}</p>`:''}<h2 class="qh">${build?T.buildK:q.k==='pick'?(q.say?T.pickSay:T.pickPlain):LABEL[q.k]}</h2>${body}</div><div class="footbar" id="qbar"><button class="pillb" id="chk" disabled>${T.check}</button></div><div id="fb"></div>`;
  if(build)renderBuild();
  if(gesture&&q.audio)play(q.audio,$('.big'));
}
function renderBuild(){
  const q=round.q,used=new Set(q.placed);
  $('#ans').innerHTML=q.placed.map((b,i)=>`<button class="tile" data-u="${i}">${tileIn(q.bank[b])}</button>`).join('');
  $('#bank').innerHTML=q.bank.map((t,i)=>`<button class="tile${used.has(i)?' used':''}" data-t="${i}"${used.has(i)?' tabindex="-1"':''}>${tileIn(t)}</button>`).join('');
  $('#chk').disabled=!q.placed.length;
}
/* a tile is a text, or [text, reading] */
const tx=t=>Array.isArray(t)?t[0]:t;
const tileIn=t=>`<span class="hz">${esc(tx(t))}</span>${Array.isArray(t)?py(t[1]):''}`;
function fbItem(q){
  if(q.k==='tone')return it(q.zh,q.zh,mark(q.base,q.tone),`${q.tone}.º tono: ${TD[q.tone]}`);
  if(q.k==='listen'||q.k==='hear')return it(q.it[0],...q.it);
  if(q.k==='build')return it(q.to,q.to,q.reading||'',q.from);
  const o=q.opts.find(x=>x.ok).o;
  if(q.say)return it(q.say,q.say,PY[q.say]||'',Array.isArray(o)||o===PY[q.say]?'':o);
  if(Array.isArray(o))return it(o[0],o[0],o[1],'');
  return `<p><b>${esc(o)}</b></p>`;
}
function answer(ok){
  const r=round,q=r.q;if(r.done)return;r.done=true;
  if(ok)r.score++;else r.wrong.push(r.items[r.i]);
  for(const w of learn(q,ok))r.words.set(w,ok&&r.words.get(w)!==false);
  $('#rprog').style.width=`${(r.i+1)/r.items.length*100}%`;
  const last=r.i+1>=r.items.length;
  $('#qbar').hidden=true;
  $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}"><div class="fbt">${fbItem(q)}${q.why?`<p>${esc(q.why)}</p>`:''}</div><div class="fbb"><p class="fbh">${ok?TICK:CROSS}<b>${ok?T.right:T.wrong}</b></p><button class="pillb" id="next">${last?T.seeResult:T.cont}</button></div></div>`;
  $('#quiz').classList.add('answered');document.documentElement.style.setProperty('--fbh',$('#fb .fb').offsetHeight+'px');$('#next').focus({preventScroll:true});
  const el=$('#fb [data-k]');if(el)play(el.dataset.k,el);
}
/* the summary of a round: right answers, accuracy and time; then the words met, the missed ones in red, and the missed questions */
function renderEnd(){
  const r=round,n=r.items.length,key=keyOf(cur),best=store.get(K+'-best',{});
  /* a round of repeated mistakes is not a whole round: it does not set the best */
  if(!r.redo&&(!best[key]||r.score/n>best[key][0]/best[key][1])){best[key]=[r.score,n];store.set(K+'-best',best)}
  const days=store.get(K+'-days',[]),d=day();if(!days.includes(d)){days.push(d);store.set(K+'-days',days.slice(-400))}
  const good=r.score>=n*.75,msg=r.score===n?T.msgPerfect:good?T.msgGood:T.msgAgain;
  const secs=Math.round((Date.now()-r.t0)/1000),time=`${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`;
  const qs=r.wrong.map(prep),les=cur.v==='lesson',ws=[...r.words].filter(([w])=>WORDS.has(w));
  const next=les&&L[cur.l.n]?`<button class="btn" data-lesson="${L[cur.l.n].id}">${T.next}${esc(L[cur.l.n].title)}</button>`:'';
  const redo=qs.length?`<button class="btn" id="redo">${T.redo}</button>`:'',again=`<button class="btn" id="again">${T.again}</button>`;
  /* the first action is the one to take: on after a good round, the mistakes again after a poor one */
  const acts=(good?[next,redo,again]:[redo||again,redo?again:'',next]).filter(Boolean).map((b,i)=>i?b:b.replace('class="btn"','class="btn pri"')).join('');
  const fin=les?`data-unit="${cur.l.u.id}"`:cur.u?`data-unit="${cur.u.id}"`:'data-home=""';
  document.body.classList.add('ended');sync().catch(()=>{});
  $('#practice').innerHTML=`<div class="quiz end"><div class="hero"><span class="disc">${good?STARI:REDO}</span><p class="msg">${msg}</p></div><div class="stats"><div class="stat b"><b class="score">${r.score} / ${n}</b><span>${T.statRight}</span></div><div class="stat g"><b>${Math.round(r.score/n*100)} %</b><span>${T.statAcc}</span></div><div class="stat r"><b>${time}</b><span>${T.statTime}</span></div></div>
<div class="acts col2">${acts}</div>
${ws.length||qs.length?`<h2 class="sumt">${T.summary}</h2>`:''}
${ws.length?`<div class="sumg w"><p class="sumh"><b>${T.sumWords}</b><span>${ws.length}</span></p>${ws.map(([w,ok])=>{const x=WORDS.get(w).it;return it(x[0],x[0],x[1],x[2],ok?'':'miss')}).join('')}</div>`:''}
${qs.length?`<div class="sumg m"><p class="sumh"><b>${T.toReview}</b><span>${qs.length}</span></p>${qs.map(fbItem).join('')}</div>`:''}</div>
<div class="footbar"><button class="pillb" ${fin}>${T.finish}</button></div>`;
  window.scrollTo({top:0});
}

/* views and routing: no link is the course's map; #u/<unit> a unit's page; #<lesson> and #<lesson>/practica a lesson and its round;
   #repaso and #repaso/<unit> the reviews. The last lesson or review is remembered */
let cur={v:''};
const lessonsOf=v=>v.v==='lesson'?[v.l]:v.u?v.u.lessons:L;
const keyOf=v=>v.v==='lesson'?v.l.id:v.u?'r:'+v.u.id:'r';
const modeOf=v=>v.v==='home'||v.v==='unit'||v.v==='levels'?v.v:v.v==='review'?'practice':v.mode;
const viewHash=v=>!v.v||v.v==='home'?(TREE&&v.g?'n/'+v.g.id:''):v.v==='levels'?'n':v.v==='unit'?'u/'+v.u.id:v.v==='review'?(v.u?'repaso/'+v.u.id:'repaso'):v.l.id+(v.mode==='practice'?'/practica':'');
const parseHash=h=>{const [a,b]=String(h||'').split('/');return TREE&&a==='n'&&(!b||GB[b])?(b?{v:'home',g:GB[b]}:{v:'levels'}):a==='u'&&UB[b]?{v:'unit',u:UB[b]}:a==='repaso'&&(!b||UB[b])?{v:'review',u:b?UB[b]:null}:LB[a]&&(!b||b==='practica')?{v:'lesson',l:LB[a],mode:b?'practice':'learn'}:null};
const bestOf=k=>store.get(K+'-best',{})[k];
const bestTxt=k=>{const b=bestOf(k);return b?T.best(b[0],b[1]):T.noRounds};
const headH=()=>$('.top').offsetHeight;
const toSec=(i,behavior)=>{const el=document.getElementById('sec'+i);if(el)window.scrollTo({top:el.getBoundingClientRect().top+scrollY-headH()-12,behavior})};

/* the course's home is its map: the units as stations on a trail, the one to go on with glowing; under it the general review,
   the week and the skills. A lesson is done when its best round reaches three quarters; a day counts when a round is finished. */
const day=(t=new Date())=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
const isDone=k=>{const b=bestOf(k);return !!b&&b[0]>=b[1]*.75};
/* the lesson to go on with: the one last opened while it is not done, else the first not done after it */
const goOn=()=>{const pos=store.get(K+'-pos',null),v=parseHash(pos&&pos.h),l=v&&v.v==='lesson'?v.l:null;return l&&!isDone(l.id)?l:L.slice(l?l.n:0).find(x=>!isDone(x.id))||L.find(x=>!isDone(x.id))||l||L[0]};
const bestNum=k=>{const x=bestOf(k);return x?`${x[0]} / ${x[1]}`:''};
const nodeOf=l=>CJK&&l.key[0].length<=2?esc(l.key[0]):l.n;
const revCard=(u,cls='')=>{const k=u?'r:'+u.id:'r',b=bestOf(k);return `<button class="lc rev${cls}" data-review="${u?u.id:''}"><span class="lci">${REDO}</span><span class="lct"><b>${u?T.unitReview:T.reviewAll}</b><span class="lw">${b?T.best(b[0],b[1]):esc(u?T.reviewSum(u.lessons.length):C.review.sum)}</span></span><span class="lca">${ARROW}</span></button>`};
/* where the reader is, as one line of links: the course and the level (both open the levels page), the group (its map),
   the unit and the lesson. The last one is where the reader is and is no link. A course with no tree has no such line */
const crumbs=(g,u,l)=>{if(!TREE)return '';
  const it=[`<button data-levels="">${esc(C.title)}</button>`];
  if(g.up)it.push(`<button data-levels="">${esc(g.up.title)}</button>`);
  it.push(u?`<button data-group="${g.id}">${esc(g.title)}</button>`:`<b aria-current="page">${esc(g.title)}</b>`);
  if(u)it.push(l?`<button data-unit="${u.id}">${T.unitN(u.n)}</button>`:`<b aria-current="page">${T.unitN(u.n)}</b>`);
  if(l)it.push(`<b aria-current="page">${T.lesson(l.n)}</b>`);
  return `<nav class="crumbs" aria-label="${T.crumbAria}">${it.join('<i aria-hidden="true">›</i>')}</nav>`};
function renderHome(g){
  g=g||goOn().u.g;
  const done=g.lessons.filter(l=>isDone(l.id)).length,at=goOn().u;
  const days=new Set(store.get(K+'-days',[])),now=new Date(),mon=new Date(now);mon.setDate(now.getDate()-(now.getDay()+6)%7);
  let streak=0;for(const t=new Date(now);streak<1000;t.setDate(t.getDate()-1)){if(days.has(day(t)))streak++;else if(day(t)!==day(now))break}
  const week=T.days.map((n,i)=>{const t=new Date(mon);t.setDate(mon.getDate()+i);const k=day(t);return `<span class="wd${days.has(k)?' on':''}${k===day(now)?' today':''}"><i>${days.has(k)?'✓':''}</i>${n}</span>`}).join('');
  $('#home').innerHTML=`<div class="col">${crumbs(g)}<div class="panel map"><div class="chead"><h1>${esc(TREE?(g.up?g.up.title+' · ':'')+g.title:C.title)}</h1><div class="hprog"><div class="prog"><i style="width:${done/g.lessons.length*100}%"></i></div><span>${T.doneOf(done,g.lessons.length)}</span></div></div>
<div class="trailbox"><svg class="trail" aria-hidden="true"><path/></svg><ol aria-label="${T.mapAria}">${g.units.map((u,i)=>{const d=u.lessons.filter(l=>isDone(l.id)).length;return `<li class="${i%2?'r':'l'}"><button class="un${u===at?' cur':''}${d===u.lessons.length?' done':''}" data-unit="${u.id}"><span class="disc">${u.n}</span><span class="ut"><b>${esc(u.title)}</b><i>${d}/${u.lessons.length}</i></span></button></li>`}).join('')}</ol></div></div>
${revCard(null)}
<div class="panel wk"><h2>${streak?T.streak(streak):T.streakNone}</h2><div class="week">${week}</div></div>
${skillsHTML()}</div>`;
  drawTrail();
}
/* the dashed trail from each station to the next: down, across and down again */
function drawTrail(){
  const box=$('.trailbox');if(!box||$('#home').hidden)return;
  const r=box.getBoundingClientRect(),ds=[...box.querySelectorAll('.disc')].map(d=>{const b=d.getBoundingClientRect();return {x:b.left+b.width/2-r.left,t:b.top-r.top,b:b.bottom-r.top}});
  let p='';
  for(let i=0;i+1<ds.length;i++){const a=ds[i],z=ds[i+1],y0=a.b+3,y1=z.t-3,ym=(y0+y1)/2,s=z.x>a.x?1:-1,k=Math.max(0,Math.min(16,(y1-y0)/2));
    p+=`M${a.x} ${y0}V${ym-k}Q${a.x} ${ym} ${a.x+s*k} ${ym}H${z.x-s*k}Q${z.x} ${ym} ${z.x} ${ym+k}V${y1}`}
  box.querySelector('.trail path').setAttribute('d',p);
}
addEventListener('resize',drawTrail);
if(document.fonts)document.fonts.ready.then(drawTrail);
/* the levels page: every level of the course as a pill and, under it, one card per group (or the level itself when it holds
   the units): its units and lessons, and how many lessons are done. The group to go on with has its circle in amber */
function renderLevels(){
  const at=goOn().u.g;let h='',up=null;
  G.forEach((g,i)=>{if(g.up&&g.up!==up)h+=`<p class="pill amber">${esc(g.up.title)}</p>`;up=g.up;
    const d=g.lessons.filter(l=>isDone(l.id)).length;
    h+=`<button class="lc${d===g.lessons.length?' done':''}${g===at?' next':''}" data-group="${g.id}"><span class="lci">${i+1}</span><span class="lct"><b>${esc(g.title)}</b><span class="lw">${T.unitsN(g.units.length)} · ${T.doneOf(d,g.lessons.length)}</span></span><span class="lca">${ARROW}</span></button>`});
  $('#levels').innerHTML=`<div class="col"><div class="uhd"><button class="chev" data-home="" aria-label="${T.backAria}: ${T.menu}">${CHEV}</button><h1>${esc(C.title)}</h1></div>${h}</div>`;
}
/* a unit's page: its lessons as cards (the one to go on with in amber, a done one with the sign to repeat), then its review */
function renderUnit(u){
  const g=goOn(),next=g.u===u?g:u.lessons.find(l=>!isDone(l.id));
  const words=l=>vocabOf(l).slice(0,5).map(x=>esc(x[0])).join(CJK?' ':' · ');
  $('#unit').innerHTML=`<div class="col">${crumbs(u.g,u)}<div class="uhd"><button class="chev" data-group="${u.g.id}" aria-label="${T.backAria}: ${T.menu}">${CHEV}</button><h1>${esc(u.title)}</h1></div>
<p class="pill amber">${T.lessonsPill}</p>
${u.lessons.map(l=>{const w=words(l);return `<button class="lc${isDone(l.id)?' done':''}${l===next?' next':''}" data-lesson="${l.id}"><span class="lci hz">${nodeOf(l)}</span><span class="lct"><small>${T.lesson(l.n)}${bestNum(l.id)?` · ${bestNum(l.id)}`:''}</small><b>${esc(l.title)}</b><span class="lw${w?' hz':''}">${w||esc(l.sum)}</span></span><span class="lca">${isDone(l.id)?REDO:ARROW}</span></button>`}).join('')}
<p class="pill teal">${T.reviewPill}</p>
${revCard(u)}</div>`;
}
/* the menu drops from the top bar: the map, the general review, the other courses, and the way out of the account */
function menu(open){
  const m=$('#menu');if(m.hidden===!open)return;
  if(open){signbox(false);
    m.querySelector('.mlist').innerHTML=`${ME?`<p class="mhello">${esc(T.hello(ME.name||''))}</p>`:''}<button data-home=""${cur.v!=='review'&&cur.v!=='levels'?' class="on"':''}>${T.menu}</button>${TREE?`<button data-levels=""${cur.v==='levels'?' class="on"':''}>${T.levels}</button>`:''}<button data-review=""${cur.v==='review'?' class="on"':''}>${T.reviewAll}</button><a href="../../">${T.allCourses}</a>${ME?`<button id="logout">${T.logout}</button>`:''}`}
  m.hidden=!open;$('#nav').setAttribute('aria-expanded',open);document.body.classList.toggle('drawn',open);
  if(open)m.querySelector('.mlist button').focus({preventScroll:true});
}
/* the sign-in box drops the same way; Google draws its own button in it */
function signbox(open){
  const b=$('#signbox');if(b.hidden===!open)return;
  if(open)menu(false);
  b.hidden=!open;document.body.classList.toggle('drawn',open);
  const s=$('#signin');if(s)s.setAttribute('aria-expanded',open);
  if(open)gsi().then(()=>google.accounts.id.renderButton($('#gbtn'),{theme:'outline',size:'large',shape:'pill',text:'continue_with',locale:T.lang==='zh-Hans'?'zh_CN':T.lang,width:String(Math.min(400,$('#gbtn').clientWidth||300))})).catch(()=>{});
}
/* where the reader is: the view and the last section whose heading has passed under the bar (-1: above the first) */
function savePos(){
  if(!cur.v||cur.v==='home'||cur.v==='unit'||cur.v==='levels')return;let s=-1;
  if(modeOf(cur)==='learn'){const y=headH()+40;document.querySelectorAll('#learn .sec[id]').forEach((el,i)=>{if(el.getBoundingClientRect().top<=y)s=i})}
  store.set(K+'-pos',{h:viewHash(cur),s});
}
function setView(v,gesture){
  const h=viewHash(v);
  if(location.hash.slice(1)!==h){if(gesture)location.hash=h;else history.replaceState(null,'','#'+h)}
  if(cur.v&&h===viewHash(cur)&&!gesture)return;
  cur=v;dlgTok++;if(stopPrev)stopPrev();stopNum();menu(false);signbox(false);
  const mode=modeOf(v);
  document.body.classList.toggle('practicing',mode==='practice');document.body.classList.toggle('learning',mode==='learn');document.body.classList.remove('ended');
  for(const k of ['home','levels','unit','learn','practice'])$('#'+k).hidden=k!==mode;
  /* on a narrow screen the line of links shows its end: where the reader is */
  const tail=()=>{const c=$('#'+mode+' .crumbs');if(c)c.scrollLeft=c.scrollWidth};
  if(mode==='home'||mode==='unit'||mode==='levels'){st.textContent='';if(mode==='home')renderHome(v.g);else if(mode==='levels')renderLevels();else renderUnit(v.u);tail();if(gesture)window.scrollTo({top:0});return}
  const ready=need(lessonsOf(v).map(l=>l.id));
  if(mode==='learn'){renderLearn(v.l);tail();if(v.l.secs.some(s=>s.b.some(b=>b.t==='nums')))loadNums().catch(()=>{})}
  else{startRound(null,gesture);ready.then(ok=>{if(ok&&!gesture&&round&&round.i===0&&!round.done&&round.q.audio)play(round.q.audio,$('.big'))})}
  if(gesture)window.scrollTo({top:0});
  savePos();
}
/* a link to a lesson opens it; no link opens the course's map */
function route(first){
  const pos=store.get(K+'-pos',null),v=parseHash(location.hash.slice(1))||{v:'home'};
  setView(v);
  if(first&&v.v==='lesson'&&pos&&pos.h===viewHash(v)&&pos.s>=0){toSec(pos.s,'instant');if(document.fonts)document.fonts.ready.then(()=>toSec(pos.s,'instant'))}
}
let saveT=0;addEventListener('scroll',()=>{clearTimeout(saveT);saveT=setTimeout(savePos,200)},{passive:true});

document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const d=t.dataset;
  if(t.id==='nav')return menu($('#menu').hidden);
  if(t.id==='signin')return signbox($('#signbox').hidden);
  if(t.classList.contains('mback')){menu(false);return signbox(false)}
  if(t.id==='logout')return logout();
  if(d.levels!==undefined)return setView({v:'levels'},true);
  if(d.group!==undefined)return setView({v:'home',g:GB[d.group]},true);
  if(d.home!==undefined)return setView({v:'home'},true);
  if(d.unit)return setView({v:'unit',u:UB[d.unit]},true);
  if(t.id==='quit')return setView(cur.v==='lesson'?{...cur,mode:'learn'}:cur.u?{v:'unit',u:cur.u}:{v:'home'},true);
  /* the lesson last read opens at the section where the reader was */
  if(d.lesson){const v={v:'lesson',l:LB[d.lesson],mode:'learn'},pos=store.get(K+'-pos',null);setView(v,true);if(pos&&pos.h===viewHash(v)&&pos.s>=0)requestAnimationFrame(()=>toSec(pos.s,'instant'));return}
  if(d.review!==undefined)return setView({v:'review',u:d.review?UB[d.review]:null},true);
  if(d.mode)return cur.v==='lesson'&&setView({...cur,mode:d.mode},true);
  if(t.classList.contains('slow')){slow=!slow;store.set(K+'-slow',slow);for(const b of document.querySelectorAll('.slow'))b.setAttribute('aria-pressed',slow);A.playbackRate=slow?.7:1;return}
  if(d.num){$('#nIn').value=fmtNum(d.num);return playNum(numChunks(toZh(numShow())),$('#nPlay'))}
  if(t.id==='nPlay'){const n=numShow();return n===null?undefined:playNum(numChunks(toZh(n)),t)}
  if(d.k){dlgTok++;return play(d.k,t)}
  if(d.play)return play(d.play,t);
  if(t.classList.contains('pall'))return playAll(t);
  if(d.o&&round&&!round.done){round.sel=+d.o;for(const b of document.querySelectorAll('.opt'))b.setAttribute('aria-pressed',b===t);$('#chk').disabled=false;return}
  if(d.t&&round&&!round.done){const q=round.q,i=+d.t;if(q.placed.includes(i))return;q.placed.push(i);renderBuild();return play(tx(q.bank[i]))}
  if(d.u&&round&&!round.done){round.q.placed.splice(+d.u,1);return renderBuild()}
  switch(t.id){
    case 'chk':{const q=round.q;if(round.done)return;
      if(q.k==='build'){const got=q.placed.map(i=>tx(q.bank[i])).join(JOIN),ok=got===q.tiles.map(tx).join(JOIN)||(q.alt||[]).includes(got);for(const b of document.querySelectorAll('.tile'))b.disabled=true;$('#ans').classList.add(ok?'ok':'no');return answer(ok)}
      if(round.sel===null)return;
      for(const b of document.querySelectorAll('.opt')){b.disabled=true;const x=q.opts[+b.dataset.o];if(x.ok)b.classList.add('ok');else if(+b.dataset.o===round.sel)b.classList.add('no')}
      return answer(q.opts[round.sel].ok)}
    case 'next':round.i++;renderQ(true);return window.scrollTo({top:0});
    case 'again':return startRound(null,true);
    case 'redo':return startRound(shuffle(round.wrong),true,true);
    case 'retry':return need(lessonsOf(cur).map(l=>l.id));
  }
});
document.addEventListener('input',e=>{if(e.target.id==='nIn')numShow()});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='nIn'){e.preventDefault();return $('#nPlay').click()}
  if(e.key==='Escape'&&!($('#menu').hidden&&$('#signbox').hidden)){menu(false);signbox(false);return $('#nav').focus()}
  if(modeOf(cur)!=='practice'||!round||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Enter'){const b=$('#next')||(!round.done&&$('#chk:not(:disabled)'));if(b){e.preventDefault();b.click()}return}
  const k=+e.key;if(k>=1&&k<=9){const b=$(`.opt[data-o="${k-1}"]`);if(b&&!b.disabled)b.click()}
});
addEventListener('hashchange',()=>route(false));
if('scrollRestoration' in history)history.scrollRestoration='manual';  // the page restores the remembered section itself
route(true);
account();
})();
}
