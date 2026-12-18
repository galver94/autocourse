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
es:{lang:'es',menu:'Lecciones',menuAria:'Lecciones del curso',slow:'Audio lento',cardAria:'Escuchar la palabra clave',modeAria:'Modo',learn:'Aprender',practice:'Practicar',
  loading:'Cargando audio…',loadFail:'No se pudo cargar el audio. ',retry:'Reintentar',stillLoading:'El audio aún se está cargando…',noVoice:'Este navegador no puede leer en voz alta.',
  warn:'<b>Ojo.</b> ',good:'Bien',bad:'Mal',playDialog:'Escuchar el diálogo',next:'Siguiente: ',reviewAll:'Repaso general',toc:'Apartados',
  gotIt:'¿Lo tienes?',gotItNote:'Haz una ronda de ejercicios con audio: escuchar, distinguir tonos y montar frases.',practiceLesson:n=>`Practicar la lección ${n}`,reviewUnit:'Repasar la unidad',
  label:{tone:'Escucha y elige el tono',listen:'Escucha y elige el significado',hear:'Escucha y elige lo que oyes'},ask:{tone:'¿Qué tono oyes?',listen:'¿Qué significa?',hear:'¿Qué has oído?'},
  againAria:'Escuchar otra vez',buildK:'Toca las piezas en orden para traducir',answerAria:'Tu respuesta',clear:'Borrar',check:'Comprobar',pickSay:'Escucha y responde',pickPlain:'Elige la correcta',
  right:'¡Correcto!',wrong:'No exactamente',seeResult:'Ver resultado',cont:'Continuar',
  msgPerfect:'¡Perfecto! Puedes pasar a la siguiente.',msgGood:'Muy bien. Repite los fallos y sigue.',msgAgain:'Vuelve a escuchar la lección y haz otra ronda.',
  result:'Resultado',toReview:'Para repasar, toca y escucha',back:'Volver a la lección',redo:'Repetir los fallos',again:'Otra ronda',
  best:(a,b)=>`Mejor ronda: ${a} / ${b}`,noRounds:'Aún sin rondas',unit:n=>`Unidad ${n}`,lesson:n=>`Lección ${n}`,unitReview:'Repaso de la unidad',
  kickReview:(n,t)=>`Unidad ${n} · ${t} · Repaso`,kickLesson:(n,t,i,all)=>`Unidad ${n} · ${t} · Lección ${i} de ${all}`,reviewTitle:t=>`Repaso: ${t}`,reviewSum:n=>`Ejercicios mezclados de las ${n} lecciones de esta unidad.`,
  slowShort:'Lento',quit:'Salir de la ronda',close:'Cerrar',saveK:'Entra para guardar tu progreso y seguirlo en cualquier dispositivo',hello:n=>`Hola, ${n}. Tu progreso se guarda en tu cuenta.`,logout:'Salir',skillsH:'Tus destrezas',skill:{oir:'Escuchar',leer:'Leer',escribir:'Escribir',hablar:'Hablar'},soon:'todavía no',
  wordsLine:(a,b,c)=>`Palabras: ${a} practicadas de ${b}, ${c} dominadas`,allCourses:'Cursos',resumeK:'Sigue donde lo dejaste',startK:'Empieza aquí',start:'Empezar',
  doneOf:(a,b)=>`${a} de ${b} lecciones`,streak:n=>n===1?'1 día seguido':`${n} días seguidos`,streakNone:'Haz hoy una ronda',days:['L','M','X','J','V','S','D']},
zh:{lang:'zh-Hans',menu:'课程',menuAria:'课程目录',slow:'慢速',cardAria:'听关键词',modeAria:'模式',learn:'学习',practice:'练习',
  loading:'正在加载声音…',loadFail:'声音加载失败。',retry:'重试',stillLoading:'声音还在加载…',noVoice:'这个浏览器不能朗读。',
  warn:'<b>注意。</b>',good:'对',bad:'错',playDialog:'听对话',next:'下一课：',reviewAll:'总复习',toc:'本课内容',
  gotIt:'学会了吗？',gotItNote:'做一轮练习：听、选、拼句子。',practiceLesson:n=>`练习第 ${n} 课`,reviewUnit:'复习本单元',
  label:{listen:'听，然后选意思',hear:'听，然后选你听到的'},ask:{listen:'是什么意思？',hear:'你听到了什么？'},
  againAria:'再听一遍',buildK:'按顺序点词块，翻译这句话',answerAria:'你的答案',clear:'清空',check:'检查',pickSay:'听，然后回答',pickPlain:'选出正确的',
  right:'答对了！',wrong:'不太对',seeResult:'看结果',cont:'继续',
  msgPerfect:'全对！可以学下一课了。',msgGood:'很好。把错题再做一遍，然后继续。',msgAgain:'再看一遍课文，然后再来一轮。',
  result:'结果',toReview:'点一下，再听一遍',back:'回到课文',redo:'重做错题',again:'再来一轮',
  best:(a,b)=>`最好成绩：${a} / ${b}`,noRounds:'还没有练习',unit:n=>`第 ${n} 单元`,lesson:n=>`第 ${n} 课`,unitReview:'单元复习',
  kickReview:(n,t)=>`第 ${n} 单元 · ${t} · 复习`,kickLesson:(n,t,i,all)=>`第 ${n} 单元 · ${t} · 第 ${i} 课（共 ${all} 课）`,reviewTitle:t=>`复习：${t}`,reviewSum:n=>`本单元 ${n} 课的混合练习。`,
  slowShort:'慢速',quit:'退出练习',close:'关闭',saveK:'登录后保存进度，换设备也能接着学',hello:n=>`${n}，你好。进度已保存到你的账号。`,logout:'退出',skillsH:'你的技能',skill:{oir:'听',leer:'读',escribir:'写',hablar:'说'},soon:'暂时没有',
  wordsLine:(a,b,c)=>`单词：练过 ${a} / ${b}，已掌握 ${c}`,allCourses:'全部课程',resumeK:'接着上次学',startK:'从这里开始',start:'开始',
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
const T=STR[S.explained_in]||STR.es,CJK=S.script==='cjk',K=C.store,REV=CJK?'复习':'↻',JOIN=CJK?'':' ';
const GRID='<svg aria-hidden="true"><use href="#tzg"/></svg>';
document.documentElement.lang=T.lang;document.title=C.title;document.body.classList.toggle('latin',!CJK);
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="tzg" viewBox="0 0 100 100"><path d="M50 0V100M0 50H100" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/></symbol></svg>
<header class="top band">
<div class="wrap bar"><a class="back" id="back" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span id="backT">${T.menu}</span></a><button id="quit" aria-label="${T.quit}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><div class="prog"><i id="rprog"></i></div><span class="cnt" id="rcnt"></span><span id="status" role="status"></span><button class="slow" id="slow" aria-pressed="false" aria-label="${T.slow}">${T.slowShort}</button><button id="nav" aria-label="${T.menu}" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>
</header>
<div id="drawer" hidden><button class="dback" id="dback" aria-label="${T.close}"></button><aside class="dpanel" aria-label="${T.menu}"><div class="dhead"><b>${T.menu}</b><button id="dclose" aria-label="${T.close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div><div id="dbody"></div></aside></div>
<main>
<section class="band" id="home" hidden></section>
<section class="band" id="heroSec" style="padding-bottom:8px">
<div class="hero">
<button id="card" aria-label="${T.cardAria}"><span class="sq">${CJK?GRID:''}<span class="hz" id="cardHz"${CJK?'':` lang="${S.teaches}"`}></span><span class="ico" aria-hidden="true"></span></span><span class="cap" id="cardCap"></span></button>
<div class="head"><p class="kick" id="kick"></p><h1 id="title">${esc(C.title)}</h1><p id="sum"></p></div>
<div class="ctl"><div class="seg" role="group" aria-label="${T.modeAria}"><button data-mode="learn" id="mLearn">${T.learn}</button><button data-mode="practice" id="mPrac">${T.practice}</button></div><p class="best" id="best"></p>${S.reading==='pinyin'?`
<p class="legend">Color del tono: <b class="t1">1.º alto</b><b class="t2">2.º sube</b><b class="t3">3.º baja-sube</b><b class="t4">4.º cae</b><b class="t5">neutro</b></p>`:''}</div>
</div>
</section>
<section class="band" id="learn" style="padding-top:8px"></section>
<section class="band" id="practice" hidden></section>
</main>
<footer class="band foot"><div class="wrap">${esc(S.sound_note)}</div></footer>
`);

const U=C.units,L=[];
U.forEach((u,i)=>{u.n=i+1;for(const l of u.lessons){l.u=u;l.n=L.length+1;L.push(l)}});
const LB=Object.fromEntries(L.map(l=>[l.id,l])),UB=Object.fromEntries(U.map(u=>[u.id,u]));
const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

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
  s.b.filter(b=>b.t==='vocab').forEach(b=>b.items.forEach(it=>{let w=WORDS.get(it[0]);if(!w)WORDS.set(it[0],w={t:it[0],lesson:l.id});s.words.push(it[0])}))})});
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
/* an answer goes into the graph and into what the server has not taken yet */
function learn(q,ok){
  const ws=wordsIn(textOf(q)),l=LB[q.l||(ws[0]&&WORDS.get(ws[0]).lesson)];
  for(const k of ['-user','-sync']){const g=store.get(K+k,emptyGraph());count(g,q,ok,ws,l);store.set(K+k,g)}
  pushSoon();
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
  if(cur.v==='home')renderHome();
}
async function account(){
  let me;try{me=await api('me')}catch{return}
  CID=me.client_id||'';
  if(me.user)await enter(me.user);else accountUI();
}
const gsi=()=>GSI||(GSI=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client?hl='+T.lang;s.async=true;s.onload=ok;s.onerror=no;document.head.append(s)}));
function accountUI(){
  const el=$('#acct');if(!el||!CID)return;
  if(ME){el.innerHTML=`${ME.picture?`<img src="${esc(ME.picture)}" alt="" referrerpolicy="no-referrer">`:''}<span>${esc(T.hello(ME.name||''))}</span><button class="linkb" id="logout">${T.logout}</button>`;return}
  el.innerHTML=`<p>${T.saveK}</p><div id="gbtn"></div>`;
  gsi().then(()=>{
    google.accounts.id.initialize({client_id:CID,callback:async r=>{try{await enter((await api('session',{credential:r.credential})).user)}catch{}}});
    google.accounts.id.renderButton($('#gbtn'),{theme:'outline',size:'large',shape:'pill',text:'continue_with',locale:T.lang==='zh-Hans'?'zh_CN':T.lang,width:String(Math.min(400,el.clientWidth||320))});
  }).catch(()=>{el.innerHTML=''});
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
  return `<section class="sk"><h2>${T.skillsH}</h2>${SKILLS.map(s=>row(s,g.skills[s])).join('')}${row('hablar')}<p>${T.wordsLine(ws.length,WORDS.size,ws.filter(known).length)}</p></section>`;
}
for(const l of L)for(const s of l.secs)for(const b of s.b)for(const i of [...(b.t==='snd'?b.items.flatMap(r=>r[2]):b.items||[]),...(b.lines||[]).map(x=>x.slice(1))])PY[i[0]]=i[1];

/* audio: one base64 MP3 bundle per concept marked "audio": true, decoded to blob URLs on first play;
   when set.json names a voice, any text without a recording is read by the device's own voice */
const AUD={},URLS={},LOADS={},GOT={};
const st=$('#status'),A=new Audio();
let slow=store.get(K+'-slow',false),onEl=null,stopPrev=null,dlgTok=0,needTok=0;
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
function renderLearn(l){
  $('#learn').innerHTML=`<div class="wrap"><nav class="toc" aria-label="${T.toc}">${l.secs.map((s,i)=>`<button data-go="${i}">${esc(s.h)}</button>`).join('')}</nav>${l.secs.map((s,i)=>`<section class="sec" id="sec${i}"><h2>${esc(s.h)}</h2>${s.b.map(b=>B[b.t](b)).join('')}</section>`).join('')}<div class="sec"><h2>${T.gotIt}</h2><p class="note">${T.gotItNote}</p><div class="acts col"><button class="btn pri" data-mode="practice">${T.practiceLesson(l.n)}</button>${l.u.lessons.at(-1)===l?`<button class="btn" data-review="${l.u.id}">${T.reviewUnit}</button>`:''}${nextBtn(l)}</div></div></div>`;
  numShow();
}

/* practice */
let round=null;
const distinct=(pool,n,key,ex)=>{const seen=new Set(ex.filter(Boolean)),out=[];for(const x of shuffle(pool)){const ks=key(x).filter(Boolean);if(ks.some(k=>seen.has(k)))continue;ks.forEach(k=>seen.add(k));out.push(x);if(out.length===n)break}return out};
function startRound(list,gesture){
  const ls=lessonsOf(cur);
  if(!list){const voc=ls.flatMap(vocabOf),na=voc.length>=4?3:0;list=shuffle([...shuffle(ls.flatMap(l=>l.practice)).slice(0,12-na),...shuffle(ls.flatMap(l=>vocabOf(l).map(x=>[x,l.id]))).slice(0,na).map(([x,lid],i)=>({k:i%2?'hear':'listen',it:x,pool:voc,l:lid}))])}
  round={items:list,i:0,score:0,wrong:[]};renderQ(gesture);
}
function prep(q){
  if(q.k==='tone')return {...q,audio:q.zh,opts:shuffle([1,2,3,4]).map(t=>({t,ok:t===q.tone}))};
  if(q.k==='pick')return {...q,audio:q.say,opts:shuffle(q.opts.map((o,i)=>({o,ok:i===0})))};
  if(q.k==='listen')return {...q,audio:q.it[0],opts:shuffle([q.it,...distinct(q.pool,3,x=>[x[0],x[2]],[q.it[0],q.it[2]])].map(x=>({o:x[2],ok:x===q.it})))};
  if(q.k==='hear')return {...q,audio:q.it[0],opts:shuffle([q.it,...distinct(q.pool,3,x=>[x[0],x[1]],[q.it[0],q.it[1]])].map(x=>({o:[x[0],x[1]],ok:x===q.it})))};
  return {...q,bank:shuffle([...q.tiles,...(q.extra||[])]),placed:[]};
}
const optHtml=(q,o)=>q.k==='tone'?`${contour(o.t)}<span>${py(mark(q.base,o.t))}<span class="es">${o.t}.º tono</span></span>`:Array.isArray(o.o)?`<span><span class="hz">${esc(o.o[0])}</span>${py(o.o[1])}</span>`:`<span>${esc(o.o)}</span>`;
const LABEL=T.label;
const QQ=T.ask;
function renderQ(gesture){
  const r=round;if(r.i>=r.items.length)return renderEnd();
  const q=r.q=prep(r.items[r.i]);r.done=false;
  $('#rprog').style.width=`${r.i/r.items.length*100}%`;$('#rcnt').textContent=`${r.i+1} / ${r.items.length}`;
  const big=q.audio?`<button class="big" data-play="${esc(q.audio)}" aria-label="${T.againAria}">${ICON}</button>`:'';
  const body=q.k==='build'
    ?`<p class="qk">${T.buildK}</p><p class="qq">${esc(q.from)}</p><div class="ans" id="ans" aria-label="${T.answerAria}"></div><div class="bank" id="bank"></div><div class="acts" id="bacts"><button class="btn" id="clr">${T.clear}</button><button class="btn pri" id="chk" disabled>${T.check}</button></div>`
    :`<p class="qk">${q.k==='pick'?(q.say?T.pickSay:T.pickPlain):LABEL[q.k]}</p><p class="qq">${esc(q.k==='pick'?q.q:QQ[q.k])}</p>${big}<div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-o="${i}"><span class="n">${i+1}</span>${optHtml(q,o)}</button>`).join('')}</div>`;
  $('#practice').innerHTML=`<div class="quiz" id="quiz">${body}<div id="fb"></div></div>`;
  if(q.k==='build')renderBuild();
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
  if(q.say)return it(q.say,q.say,PY[q.say]||'',Array.isArray(o)?'':o);
  if(Array.isArray(o))return it(o[0],o[0],o[1],'');
  return `<p><b>${esc(o)}</b></p>`;
}
function answer(ok){
  const r=round,q=r.q;if(r.done)return;r.done=true;
  if(ok)r.score++;else r.wrong.push(r.items[r.i]);learn(q,ok);
  $('#rprog').style.width=`${(r.i+1)/r.items.length*100}%`;
  const last=r.i+1>=r.items.length;
  $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}"><h3>${ok?T.right:T.wrong}</h3>${fbItem(q)}${q.why?`<p>${esc(q.why)}</p>`:''}<div class="acts"><button class="btn pri" id="next">${last?T.seeResult:T.cont}</button></div></div>`;
  $('#quiz').classList.add('answered');document.documentElement.style.setProperty('--fbh',$('#fb .fb').offsetHeight+24+'px');$('#next').focus({preventScroll:true});
  const el=$('#fb [data-k]');if(el)play(el.dataset.k,el);
}
function renderEnd(){
  const r=round,n=r.items.length,key=keyOf(cur),best=store.get(K+'-best',{});
  if(!best[key]||r.score/n>best[key][0]/best[key][1]){best[key]=[r.score,n];store.set(K+'-best',best)}
  const days=store.get(K+'-days',[]),d=day();if(!days.includes(d)){days.push(d);store.set(K+'-days',days.slice(-400))}
  const good=r.score>=n*.75,msg=r.score===n?T.msgPerfect:good?T.msgGood:T.msgAgain;
  const qs=r.wrong.map(prep),les=cur.v==='lesson';
  const next=les?nextBtn(cur.l):`<button class="btn" data-home="">${T.menu}</button>`;
  const redo=qs.length?`<button class="btn" id="redo">${T.redo}</button>`:'',again=`<button class="btn" id="again">${T.again}</button>`;
  /* the first action is the one to take: on after a good round, the mistakes again after a poor one */
  const acts=(good?[next,redo,again]:[redo||again,redo?again:'',next]).filter(Boolean).map((b,i)=>i?b:b.replace('class="btn"','class="btn pri"')).join('');
  document.body.classList.add('ended');sync().catch(()=>{});
  $('#practice').innerHTML=`<div class="quiz end"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="rg"/>${r.score?`<circle cx="60" cy="60" r="52" class="rv" pathLength="100" stroke-dasharray="${r.score/n*100} 100"/>`:''}</svg><p class="score">${r.score}<small> / ${n}</small></p></div><p class="qq">${msg}</p><div class="acts col">${acts}${les?`<button class="linkb" data-mode="learn">${T.back}</button>`:''}</div>${qs.length?`<p class="qk">${T.toReview}</p><div class="exs">${qs.map(fbItem).join('')}</div>`:''}</div>`;
  renderHero();window.scrollTo({top:0});
}

/* views and routing: #<lesson>, #<lesson>/practica, #repaso, #repaso/<unit>; the last place is remembered */
let cur={v:''};
const lessonsOf=v=>v.v==='lesson'?[v.l]:v.u?v.u.lessons:L;
const keyOf=v=>v.v==='lesson'?v.l.id:v.u?'r:'+v.u.id:'r';
const modeOf=v=>v.v==='review'?'practice':v.mode;
const viewHash=v=>!v.v||v.v==='home'?'':v.v==='review'?(v.u?'repaso/'+v.u.id:'repaso'):v.l.id+(v.mode==='practice'?'/practica':'');
const parseHash=h=>{const [a,b]=String(h||'').split('/');return a==='repaso'&&(!b||UB[b])?{v:'review',u:b?UB[b]:null}:LB[a]&&(!b||b==='practica')?{v:'lesson',l:LB[a],mode:b?'practice':'learn'}:null};
const bestOf=k=>store.get(K+'-best',{})[k];
const bestTxt=k=>{const b=bestOf(k);return b?T.best(b[0],b[1]):T.noRounds};
const keySize=s=>CJK?(s.length>1?'clamp(64px,9vw,104px)':'clamp(110px,15vw,160px)'):s.length<=3?'clamp(72px,11vw,112px)':s.length<=8?'clamp(38px,6vw,60px)':'clamp(26px,4vw,40px)';
const headH=()=>$('.top').offsetHeight;
const toSec=(i,behavior)=>{const el=document.getElementById('sec'+i);if(el)window.scrollTo({top:el.getBoundingClientRect().top+scrollY-headH()-12,behavior})};

/* the course's home: the path of units and lessons, what is done, the days practised and where to go on.
   A lesson is done when its best round reaches three quarters; a day counts when a round is finished. */
const day=(t=new Date())=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
const isDone=k=>{const b=bestOf(k);return !!b&&b[0]>=b[1]*.75};
const resume=()=>{const pos=store.get(K+'-pos',null),v=parseHash(pos&&pos.h);return v?{v,pos}:{v:{v:'lesson',l:L.find(l=>!isDone(l.id))||L[0],mode:'learn'},pos:null}};
const bestNum=k=>{const x=bestOf(k);return x?`${x[0]} / ${x[1]}`:''};
const nodeOf=l=>CJK&&l.key[0].length<=2?esc(l.key[0]):l.n;
/* the path of units and lessons; `at` is the lesson to ring */
const pathHTML=at=>U.map(u=>`<section class="hu"><div class="uh"><div><small>${T.unit(u.n)}</small><h2>${esc(u.title)}</h2></div><span class="uc">${u.lessons.filter(l=>isDone(l.id)).length} / ${u.lessons.length}</span></div><ol class="path">${u.lessons.map(l=>`<li><button class="pl${isDone(l.id)?' done':''}${l===at?' next':''}" data-lesson="${l.id}"><span class="node hz">${nodeOf(l)}</span><span class="pt"><small>${T.lesson(l.n)}</small><b>${esc(l.title)}</b></span><span class="pb">${bestNum(l.id)}</span></button></li>`).join('')}<li><button class="pl rev${isDone('r:'+u.id)?' done':''}" data-review="${u.id}"><span class="node hz">${REV}</span><span class="pt"><b>${T.unitReview}</b></span><span class="pb">${bestNum('r:'+u.id)}</span></button></li></ol></section>`).join('');
function renderHome(){
  const done=L.filter(l=>isDone(l.id)).length,{v,pos}=resume(),nl=v.v==='lesson'?v.l:null;
  const days=new Set(store.get(K+'-days',[])),now=new Date(),mon=new Date(now);mon.setDate(now.getDate()-(now.getDay()+6)%7);
  let streak=0;for(const t=new Date(now);streak<1000;t.setDate(t.getDate()-1)){if(days.has(day(t)))streak++;else if(day(t)!==day(now))break}
  const week=T.days.map((n,i)=>{const t=new Date(mon);t.setDate(mon.getDate()+i);const k=day(t);return `<span class="wd${days.has(k)?' on':''}${k===day(now)?' today':''}"><i>${days.has(k)?'✓':''}</i>${n}</span>`}).join('');
  const title=nl?nl.title:v.u?T.reviewTitle(v.u.title):T.reviewAll;
  $('#home').innerHTML=`<div class="wrap"><div class="hhead"><h1>${esc(C.title)}</h1><div class="hprog"><div class="prog"><i style="width:${done/L.length*100}%"></i></div><span>${T.doneOf(done,L.length)}</span></div><div class="week">${week}<span class="ws">${streak?T.streak(streak):T.streakNone}</span></div></div>
<button class="go" data-continue=""><span class="gk">${pos?T.resumeK:T.startK}</span><span class="gt"><span class="hz gn">${nl?nodeOf(nl):REV}</span><span>${nl?`<small>${T.unit(nl.u.n)} · ${T.lesson(nl.n)}</small>`:''}<b>${esc(title)}</b></span></span><span class="gb">${pos?T.cont:T.start}</span></button>
${skillsHTML()}<div class="acct" id="acct"></div>${pathHTML(nl)}
<div class="acts col hall"><button class="btn" data-review="">${T.reviewAll}${bestNum('r')?` · ${bestNum('r')}`:''}</button></div></div>`;
  accountUI();
}
/* the side panel: the same path from inside any lesson, with the open lesson ringed, so that going to another one needs no way back */
function drawer(open){
  const d=$('#drawer');if(d.hidden===!open)return;
  if(open)$('#dbody').innerHTML=pathHTML(cur.v==='lesson'?cur.l:null)+`<div class="acts col hall"><button class="btn" data-review="">${T.reviewAll}</button></div>`;
  d.hidden=!open;$('#nav').setAttribute('aria-expanded',open);document.body.classList.toggle('drawn',open);
  if(open){const at=$('#dbody .pl.next');if(at)at.scrollIntoView({block:'center'});$('#dclose').focus({preventScroll:true})}
}

function renderHero(){
  const v=cur,rev=v.v==='review',l=rev?C.review:v.l,u=rev?v.u:v.l.u,[zh,p,es]=l.key;
  $('#card').dataset.k=zh;$('#cardHz').textContent=zh;$('#cardHz').style.fontSize=keySize(zh);
  $('#cardCap').innerHTML=`${py(p)}<span class="es">${esc(es)}</span>`;
  $('#card .ico').innerHTML=ICON;
  $('#kick').textContent=rev?(u?T.kickReview(u.n,u.title):T.reviewAll):T.kickLesson(u.n,u.title,v.l.n,L.length);
  $('#title').textContent=rev&&u?T.reviewTitle(u.title):l.title;
  $('#sum').textContent=rev&&u?T.reviewSum(u.lessons.length):l.sum;
  $('#mLearn').hidden=rev;
  $('#mLearn').setAttribute('aria-pressed',!rev&&v.mode==='learn');$('#mPrac').setAttribute('aria-pressed',rev||v.mode==='practice');
  $('#best').textContent=bestTxt(keyOf(v));
}
/* where the reader is: the view and the last section whose heading has passed under the bar (-1: above the first) */
function savePos(){
  if(!cur.v||cur.v==='home')return;let s=-1;
  if(modeOf(cur)==='learn'){const y=headH()+40;document.querySelectorAll('#learn .sec[id]').forEach((el,i)=>{if(el.getBoundingClientRect().top<=y)s=i})}
  store.set(K+'-pos',{h:viewHash(cur),s});
}
function setView(v,gesture){
  const h=viewHash(v);
  if(location.hash.slice(1)!==h){if(gesture)location.hash=h;else history.replaceState(null,'','#'+h)}
  if(cur.v&&h===viewHash(cur)&&!gesture)return;
  cur=v;dlgTok++;if(stopPrev)stopPrev();stopNum();drawer(false);
  const home=v.v==='home',mode=home?'home':modeOf(v);
  document.body.classList.toggle('practicing',mode==='practice');document.body.classList.remove('ended');
  $('#home').hidden=!home;$('#heroSec').hidden=home;$('#learn').hidden=mode!=='learn';$('#practice').hidden=mode!=='practice';
  $('#back').href=home?'../../':'#';$('#backT').textContent=home?T.allCourses:T.menu;
  if(home){st.textContent='';renderHome();if(gesture)window.scrollTo({top:0});return}
  renderHero();
  const ready=need(lessonsOf(v).map(l=>l.id));
  if(mode==='learn'){renderLearn(v.l);if(v.l.secs.some(s=>s.b.some(b=>b.t==='nums')))loadNums().catch(()=>{})}
  else{startRound(null,gesture);ready.then(ok=>{if(ok&&!gesture&&round&&round.i===0&&!round.done&&round.q.audio)play(round.q.audio,$('.big'))})}
  if(gesture)window.scrollTo({top:0,behavior:'smooth'});
  savePos();
}
/* a link to a lesson opens it; no link opens the course's home, whose first card leads back to the remembered place */
function route(first){
  const pos=store.get(K+'-pos',null),v=parseHash(location.hash.slice(1))||{v:'home'};
  setView(v);
  if(first&&v.v!=='home'&&pos&&pos.h===viewHash(v)&&pos.s>=0){toSec(pos.s,'instant');if(document.fonts)document.fonts.ready.then(()=>toSec(pos.s,'instant'))}
}
let saveT=0;addEventListener('scroll',()=>{clearTimeout(saveT);saveT=setTimeout(savePos,200)},{passive:true});

$('#slow').setAttribute('aria-pressed',slow);

document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const d=t.dataset;
  if(t.id==='nav')return drawer(true);
  if(t.id==='logout')return logout();
  if(t.id==='dclose'||t.id==='dback')return drawer(false);
  if(d.continue!==undefined){const {v,pos}=resume();setView(v,true);if(pos&&pos.s>=0&&modeOf(v)==='learn')requestAnimationFrame(()=>toSec(pos.s,'instant'));return}
  if(d.home!==undefined)return setView({v:'home'},true);
  if(t.id==='quit')return cur.v==='lesson'?setView({...cur,mode:'learn'},true):setView({v:'home'},true);
  if(d.lesson)return setView({v:'lesson',l:LB[d.lesson],mode:'learn'},true);
  if(d.review!==undefined)return setView({v:'review',u:d.review?UB[d.review]:null},true);
  if(d.mode)return cur.v==='lesson'&&setView({...cur,mode:d.mode},true);
  if(d.num){$('#nIn').value=fmtNum(d.num);return playNum(numChunks(toZh(numShow())),$('#nPlay'))}
  if(t.id==='nPlay'){const n=numShow();return n===null?undefined:playNum(numChunks(toZh(n)),t)}
  if(d.k){dlgTok++;return play(d.k,t)}
  if(d.play)return play(d.play,t);
  if(d.go)return toSec(d.go,'smooth');
  if(t.classList.contains('pall'))return playAll(t);
  if(d.o&&round&&!round.done){const q=round.q,o=q.opts[+d.o];
    for(const b of document.querySelectorAll('.opt')){b.disabled=true;const x=q.opts[+b.dataset.o];if(x.ok)b.classList.add('ok');else if(b===t)b.classList.add('no')}
    return answer(o.ok)}
  if(d.t&&round&&!round.done){const q=round.q,i=+d.t;if(q.placed.includes(i))return;q.placed.push(i);renderBuild();return play(tx(q.bank[i]))}
  if(d.u&&round&&!round.done){round.q.placed.splice(+d.u,1);return renderBuild()}
  switch(t.id){
    case 'chk':{const q=round.q;const got=q.placed.map(i=>tx(q.bank[i])).join(JOIN),ok=got===q.tiles.map(tx).join(JOIN)||(q.alt||[]).includes(got);for(const b of document.querySelectorAll('.tile'))b.disabled=true;$('#bacts').hidden=true;$('#ans').style.borderColor=ok?'var(--ok)':'var(--bad)';return answer(ok)}
    case 'clr':round.q.placed=[];return renderBuild();
    case 'next':round.i++;renderQ(true);return window.scrollTo({top:0});
    case 'again':return startRound(null,true);
    case 'redo':return startRound(shuffle(round.wrong),true);
    case 'retry':return need(lessonsOf(cur).map(l=>l.id));
    case 'slow':slow=!slow;store.set(K+'-slow',slow);t.setAttribute('aria-pressed',slow);A.playbackRate=slow?.7:1;return;
  }
});
document.addEventListener('input',e=>{if(e.target.id==='nIn')numShow()});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='nIn'){e.preventDefault();return $('#nPlay').click()}
  if(e.key==='Escape'&&!$('#drawer').hidden){drawer(false);return $('#nav').focus()}
  if(cur.v==='home'||modeOf(cur)!=='practice'||!round||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Enter'){const b=$('#next')||(!round.done&&$('#chk:not(:disabled)'));if(b){e.preventDefault();b.click()}return}
  const k=+e.key;if(k>=1&&k<=9){const b=$(`.opt[data-o="${k-1}"]`);if(b&&!b.disabled)b.click()}
});
addEventListener('hashchange',()=>route(false));
if('scrollRestoration' in history)history.scrollRestoration='manual';  // the page restores the remembered section itself
route(true);
account();
})();
}
