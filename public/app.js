// What is on screen, what is saved, the daily limit, and every tap.
// ---------- saved on this device only ----------
const KEY='fourfields.v1';let saved=true;
const DB=Object.assign({kids:[],cur:null,code:'',money:({'Asia/Manila':'PHP','Asia/Kolkata':'INR','Asia/Calcutta':'INR','Europe/London':'GBP'})[Intl.DateTimeFormat().resolvedOptions().timeZone]||(/^Europe\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'EUR':'USD')},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));saved=true}catch{saved=false}};
const day=(o=0)=>{const d=new Date;d.setDate(d.getDate()-o);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const kid=()=>DB.kids.find(k=>k.id===DB.cur);
const base=age=>age<7?0:age<9?1:age<11?2:3;
const lvl=(k,g)=>k.lv[g]??base(k.age);
const used=k=>k.days[day()]||0,cap=k=>(k.mins+(k.more?.d===day()?k.more.m:0))*60;
const part=k=>k.mins?Math.min(1,used(k)/cap(k)):0,over=k=>k.stop===day()||!!k.mins&&used(k)>=cap(k);
const LV=['Ages 5–6','Ages 7–8','Ages 9–10','Ages 11–12'],IDS=Object.keys(G);
const FIELD=[['num','Numbers',['scale','beds']],['wor','Words',['word','read']],['puz','Puzzles',['snail','tiles']],['wld','Everyday',['shop','clock']]];

// ---------- what is on screen ----------
let S={view:'who'};const UI={};const app=document.getElementById('app');
const go=(view,x={})=>{hush();S={view,...x};draw();scrollTo(0,0);const h=app.querySelector('h1');if(h){h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}};

// ---------- voice: the one built into the device ----------
const voices=()=>{try{return speechSynthesis.getVoices()}catch{return[]}};voices();
try{speechSynthesis.addEventListener('voiceschanged',()=>{if(S.view==='game'&&!document.querySelector('.say'))draw()})}catch{}
const hush=()=>{try{speechSynthesis.cancel()}catch{}};
const speak=t=>{hush();const vs=voices();if(!vs.length)return;const u=new SpeechSynthesisUtterance(t.replace(/▢/g,'box').replace(/×/g,'times'));
 u.voice=vs.find(v=>/^en/i.test(v.lang)&&v.default)||vs.find(v=>/^en/i.test(v.lang))||null;u.lang=u.voice?.lang||'en-US';u.rate=.85;speechSynthesis.speak(u)};

// ---------- a set of questions ----------
const newQ=()=>{const k=kid(),g=G[S.g];S.q=g.make(S.l,S.i,S.no);S.w=g.init(S.q);S.tries=0;S.done=false;S.msg='';UI.ang=0;UI.run=UI.next=null;UI.busy=UI.walk=false};
const start=id=>{const k=kid();hush();S={view:'game',g:id,l:lvl(k,id),i:0,no:k.sets[id]||0,first:0};newQ();draw();scrollTo(0,0);auto()};
const auto=()=>{if(S.view==='game'&&S.l===0&&kid()?.voice)speak(S.q.say||S.q.ask)};
const note=()=>{const k=kid();k.miss=[{g:S.g,t:S.q.lab},...k.miss.filter(m=>m.t!==S.q.lab)].slice(0,8);save()};
async function check(){
 if(UI.busy)return;const g=G[S.g],q=S.q,r=g.check(q,S.w);
 if(r.run)await walk(r.run);
 if(S.view!=='game'||S.q!==q)return;
 if(r.ok){S.done=true;S.msg=r.msg;if(!S.tries&&!S.shown)S.first++}
 else{S.msg=r.msg;if(!r.free){S.tries++;if(S.tries===2)note();UI.busy=true;setTimeout(()=>{if(S.q!==q)return;UI.busy=false;const b=document.getElementById('check');if(b)b.disabled=false;},1400)}}
 draw();if(r.ok)document.getElementById('check')?.focus({preventScroll:true})}
async function walk(st){UI.busy=UI.walk=true;UI.run={};const me=S.q;for(let i=0;i<st.length;i++){UI.run.s=st[i];if(st[i].got)UI.run.got=1;
  const el=document.getElementById('snl');if(i&&el){el.style.cssText=G.snail.tf(st[i]);document.querySelectorAll('.plan .cmd').forEach((c,k)=>c.classList.toggle('now',k===st[i].k))}
  await new Promise(r=>setTimeout(r,i?430:120));if(S.q!==me)return;if(st[i].got)board()}
 UI.busy=UI.walk=false;UI.run={s:{...st.at(-1),k:-1},got:UI.run.got}}
const show=()=>{const g=G[S.g],f=S.w.found||[];S.shown=true;S.w=g.solve(S.q);if(S.g==='beds'&&S.q.need)S.w.found=[];S.msg=g.tell(S.q,S.w);if(S.g==='beds'&&S.q.need){const all=[];for(let r=1;r<=S.q.rows;r++)for(let c=1;c<=S.q.cols;c++)if(r*c===S.q.area)all.push([r,c]);S.w.found=all;S.msg=all.map(a=>a.join(' × ')).join(', ')+` all make ${S.q.area}.`}
 if(S.g==='snail'){S.tries=0}else S.done=true;draw()};
const next=()=>{const g=G[S.g];hush();S.shown=false;if(S.i+1>=g.n)return finish();S.i++;if(over(kid()))return go('night',{g:S.g});newQ();draw();scrollTo(0,0);auto()};
const finish=()=>{const k=kid(),id=S.g,g=G[id],good=S.first>=g.n-1,l=S.l;k.sets[id]=(k.sets[id]||0)+1;k.last[id]=[S.first,g.n];k.ok[id]=good?(k.ok[id]||0)+1:0;
 let up=false;if(good&&k.ok[id]>=2&&l<3)up=true;if(S.first<=1&&l>0){k.lv[id]=l-1;k.ok[id]=0}
 save();go('done',{g:id,up,tip:pick(OUT[id][l<2?0:1])})};

// ---------- drawing the pages ----------
const speaker=svg(P('M4 9h5l6-5v16l-6-5H4z','var(--ink)')+L('M18 9q2.500 3 0 6M20.500 6.500q4.500 5.500 0 11','var(--ink)',2),24,24,'width="28" aria-hidden="true"');
const back=svg(L('M14 5l-7 7 7 7M8 12h12','var(--ink)',3),24,24,'width="28" aria-hidden="true"');
const garden=k=>`<section class="garden" aria-label="Your garden"><div class="in"><h2 style="font-size:20px;margin-bottom:4px">${k.plants.length?`${esc(k.name)}’s garden`:'Your garden'}</h2>${k.plants.length?`<div class="plants">${k.plants.slice(-60).map(p=>svg(PLANT[p],100,100,`role="img" aria-label="${p}"`)).join('')}</div>`:'<p>Finish a set of questions and plant something here. It stays for good.</p>'}</div></section>`;
const VIEW={
who:()=>`<header class="sky wait" style="flex:1;padding-bottom:150px"><i class="sun"></i><div class="in" style="display:grid;gap:22px;max-width:760px"><div><h1>Four Fields</h1><p style="font-size:20px;max-width:32em;margin-top:8px">Eight slow games about numbers, words, puzzles and everyday things. They end when the sun goes down.</p></div>
 <div class="card">${DB.kids.length&&!S.add?`<h2>Who is playing?</h2><div class="row">${DB.kids.map(k=>btn('kid',k.id,esc(k.name),'class="btn"')).join('')}</div><div class="row">${btn('add','','Add a child','class="btn line"')}${btn('gate','','For grown-ups','class="btn line"')}</div>`
 :`<h2>Who is playing?</h2><label for="nm">First name or nickname<input type="text" id="nm" maxlength="16" autocomplete="off" value="${esc(S.nm||'')}"></label><div style="display:grid;gap:6px"><b id="agl">Age</b><div class="ages" role="group" aria-labelledby="agl">${[5,6,7,8,9,10,11,12].map(a=>btn('age',a,a,`aria-pressed="${S.age===a}"`)).join('')}</div></div><p class="note" aria-live="polite">${S.err||'The age sets the first level. It can change later for each game.'}</p><div class="row">${btn('make','','Go to the fields','class="btn"')}${DB.kids.length?btn('noadd','','Cancel','class="btn line"'):btn('gate','','For grown-ups','class="btn line"')}</div>`}</div></div></header>
 <div class="front" aria-hidden="true">${FIELD.map(([f,,ids],i)=>`<div class="field f-${f}">${hill(i)}${svg(ART[ids[i%2]],200,170,'class="art"')}</div>`).join('')}</div>`,
home:()=>{const k=kid();return`<header class="sky" style="--d:${part(k)}"><i class="sun"></i><div class="in"><h1>Hello, ${esc(k.name)}</h1><div class="row">${btn('who','','Change player','class="btn plain"')}${btn('gate','','For grown-ups','class="btn plain"')}</div></div></header>
 <div class="fields">${FIELD.map(([f,n,ids],i)=>`<section class="field f-${f}">${hill(i)}<h2>${n}</h2><div class="places">${ids.map(id=>btn('play',id,svg(ART[id],200,170)+`<span>${G[id].name}</span>`,'class="place"')).join('')}</div></section>`).join('')}</div>${garden(k)}`},
game:()=>{const g=G[S.g],k=kid(),v=voices().length;return`<div class="game f-${g.f}" style="--d:${part(k)}"><div class="bar">${btn('home','',back,'class="icon" aria-label="Back to the fields"')}<h1>${g.name}</h1><div class="steps" role="img" aria-label="Question ${S.i+1} of ${g.n}">${[...Array(g.n)].map((_,i)=>`<i class="${i<S.i||(i===S.i&&S.done)?'on':''}"></i>`).join('')}</div>${k.mins?`<div class="day" role="img" aria-label="${Math.max(0,Math.round((cap(k)-used(k))/60))} minutes left today"><i></i></div>`:''}</div>
 <div class="sheet"><div class="ask">${v?btn('say','',speaker,'class="icon say" aria-label="Read it to me"'):''}<p>${S.q.ask}</p></div><div id="board">${g.draw(S.q,S.w)}</div>
 <div class="say2 ${S.done&&!S.shown?'yes':''}" role="status"><p>${S.msg||'<span class="note">Take your time.</span>'}</p></div>
 <div class="foot">${S.tries>=3&&!S.done?btn('show','','Show me how','class="btn line"'):''}${S.done?btn('next','',S.i+1>=g.n?'Finish':'Next','class="btn" id="check"'):btn('check','',g.go,`class="btn" id="check" ${UI.busy?'disabled':''}`)}</div></div></div>`},
done:()=>{const g=G[S.g],k=kid();return`<div class="quiet f-${g.f}"><div><h1>That set is finished.</h1>
 ${S.planted?`<div class="card"><div class="row" style="flex-wrap:nowrap">${svg(PLANT[S.planted],100,100,'width="92" style="flex:none" aria-hidden="true"')}<h2>Your ${S.planted.toLowerCase()} is in the garden.</h2></div></div>`:`<div class="card"><h2>What would you like to plant?</h2><div class="pick">${Object.keys(PLANT).map(p=>btn('plant',p,svg(PLANT[p])+p)).join('')}</div></div>`}
 ${S.up?`<div class="card"><h2>${S.up==='yes'?'Next time will be a little harder.':S.up==='no'?'It will stay the same for now.':'These look comfortable. Would you like harder ones next time?'}</h2>${S.up===true?`<div class="row">${btn('up','yes','Yes, harder','class="btn"')}${btn('up','no','Stay here','class="btn line"')}</div>`:''}</div>`:''}
 <div class="card"><h2>Away from the screen</h2><p>${S.tip}</p><p class="note">Before you go on, look out of a window at something far away and breathe slowly.</p></div>
 <div class="row">${btn('stop','','I’m finished for today','class="btn"')}${btn('home','','Back to the fields','class="btn plain"')}</div></div></div>`},
night:()=>{const k=kid(),tip=S.tip||(S.tip=pick(OUT[S.g||pick(IDS)][base(k.age)<2?0:1]));return`<div class="night"><div class="in"><h1>The sun has gone down.</h1><p>Good work today, ${esc(k.name)}. The fields open again tomorrow.</p><p><b>Now try this:</b> ${tip}</p><div class="row">${btn('who','','Change player','class="btn"')}${btn('gate','','For grown-ups','class="btn line"')}</div></div>
 <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[[120,40],[300,90],[520,30],[700,80],[1040,120],[1130,40],[420,140],[60,130]].map(([x,y],i)=>C(x,y,i%3?3:4.500,'#f4efdd')).join('')}${C(890,76,46,'#f2d98a')}${C(874,64,9,'#dcbf68')}${C(904,92,7,'#dcbf68')}${P('M0 190Q300 90 640 180T1200 150V300H0z','#1f4660')}${P('M0 230Q260 160 560 226T1200 200V300H0z','#28584f')}${P('M0 262Q400 210 760 262T1200 246V300H0z','#1b3d3a')}<g transform="translate(250 134) scale(.62)">${ART.clock}</g><g transform="translate(560 196) scale(.8)">${SNAIL}</g></svg></div>`},
gate:()=>`<div class="quiet gr"><div style="max-width:520px"><h1>For grown-ups</h1><div class="card"><label for="code">${DB.code?'Enter your 4-digit code':'Choose a 4-digit code to keep these settings yours'}<input type="text" id="code" inputmode="numeric" maxlength="4" autocomplete="off"></label><p class="note" aria-live="polite">${S.err||(DB.code?'':'Write it down somewhere. It is kept only on this device.')}</p><div class="row">${btn('code','','Open','class="btn"')}${btn('leave','','Go back','class="btn line"')}</div></div>
 ${DB.code?S.forgot?`<div class="card"><p>The only way past a lost code is to start again. That removes every child, garden and level on this device.</p><div class="row">${btn('wipe','','Erase everything','class="btn"')}${btn('keep','','Keep it','class="btn line"')}</div></div>`:btn('forgot','','I forgot the code','class="btn line" style="justify-self:start"'):''}</div></div>`,
grown:()=>{const k=DB.kids.find(x=>x.id===S.id)||DB.kids[0],mx=k?Math.max(1,...[...Array(7)].map((_,i)=>k.days[day(i)]||0)):1;return`<div class="quiet gr"><div style="max-width:900px"><div class="row" style="justify-content:space-between"><h1>For grown-ups</h1>${btn('leave','','Close','class="btn"')}</div>${saved?'':'<p><b>This browser is not letting the page save.</b> Progress will be lost when it closes.</p>'}
 ${k?`<div class="chips" role="group" aria-label="Child">${DB.kids.map(x=>btn('see',x.id,esc(x.name),`aria-pressed="${x.id===k.id}"`)).join('')}</div>
 <div class="card"><h2>${esc(k.name)}, age ${k.age}</h2><div style="display:grid;gap:8px"><b>Minutes a day</b><div class="chips" role="group" aria-label="Minutes a day">${[10,15,20,30,45,0].map(m=>btn('mins',m,m||'No limit',`aria-pressed="${k.mins===m}"`)).join('')}</div><p class="note">Used today: ${Math.round(used(k)/60)} minutes. Only time spent on questions counts, and a question is never cut off halfway.</p></div>
 ${k.mins||over(k)?`<div class="row">${btn('more','',!k.mins?'Open again today':over(k)?'Open for 10 more minutes today':'Add 10 minutes today','class="btn line"')}</div>`:''}
 <label class="tick"><input type="checkbox" id="voice" ${k.voice?'checked':''}>Read questions aloud by itself at the easiest level</label>${voices().length?'':'<p class="note">This browser has no reading voice, so a young child will need someone to read the questions.</p>'}
 <div><b>The last seven days</b><div class="days" style="margin-top:6px">${[...Array(7)].map((_,j)=>{const i=6-j,s=k.days[day(i)]||0,d=new Date;d.setDate(d.getDate()-i);return`<div><span>${Math.round(s/60)}<i style="height:${s/mx*50}px"></i></span>${d.toLocaleDateString('en',{weekday:'short'})}</div>`}).join('')}</div><p class="note">Minutes each day.</p></div></div>
 <div class="card"><h2>Level for each game</h2><p class="note">After two sets with at most one slip each, the child is offered a harder level. After a very hard set, the level drops by one without comment.</p><div class="lv">${IDS.map(id=>`<div><span>${G[id].name}<br><small>${k.sets[id]?`${k.sets[id]} ${k.sets[id]>1?'sets':'set'}. Last time ${k.last[id][0]} of ${k.last[id][1]} right at the first try.`:'Not played yet.'}</small></span><select id="lv-${id}" data-lv="${id}" aria-label="Level for ${G[id].name}">${LV.map((t,i)=>`<option value="${i}" ${lvl(k,id)===i?'selected':''}>${t}</option>`).join('')}</select></div>`).join('')}</div></div>
 <div class="card"><h2>Worth doing together</h2>${k.miss.length?`<p>These took more than one try lately.</p><ul>${k.miss.map(m=>`<li>${esc(m.t)} <span class="note">(${G[m.g].name})</span></li>`).join('')}</ul>`:'<p>Nothing yet. Questions that take more than one try will be listed here.</p>'}</div>`:'<p>No children added yet.</p>'}
 <div class="card"><h2>All children</h2><label for="money">Money used in the Market Stall<select id="money">${Object.entries(MONEY).map(([c,m])=>`<option value="${c}" ${DB.money===c?'selected':''}>${m.n}</option>`).join('')}</select></label><p class="note">Prices are play prices.</p>
 ${k?S.del?`<p>Remove ${esc(k.name)}, with their garden and levels? This cannot be undone.</p><div class="row">${btn('del','yes',`Remove ${esc(k.name)}`,'class="btn"')}${btn('del','no','Keep','class="btn line"')}</div>`:`<div class="row">${btn('newcode','','Change the code','class="btn line"')}${btn('del','ask',`Remove ${esc(k.name)}`,'class="btn line"')}</div>`:''}</div>
 <div class="card"><h2>What this does about attention</h2><ul><li>No coins, streaks, prizes by chance, countdowns, ads or autoplay. Nothing is lost by stopping.</li><li>After a wrong answer there is a short pause and a hint, so fast guessing does not pay.</li><li>Each set is four or five questions. Then it stops and suggests something to do away from the screen.</li></ul>
 <p>No game can promise to prevent ADHD. Studies link heavy screen use with attention problems, but have not shown that screens are the cause (<a href="https://health.clevelandclinic.org/screen-time-and-adhd">Cleveland Clinic</a>). The American Academy of Pediatrics now asks families to look at <a href="https://www.healthychildren.org/English/family-life/Media/Pages/helping-kids-thrive-in-a-digital-world-AAP-policy-explained.aspx">what children watch and play, and what it crowds out</a>, as well as the minutes. Sleep, outdoor play and time with you matter more than anything here. If you are worried about a child’s attention, ask their doctor.</p>
 <p class="note">Names, ages and progress stay in this browser on this device. Clearing the browser’s data removes them.</p><p class="note"><a href="https://bysnstudio.com/" target="_blank" rel="noopener">Made by SN Studio</a></p></div></div></div>`}
};
function board(){const b=document.getElementById('board');if(b){b.innerHTML=G[S.g].draw(S.q,S.w);G[S.g].after?.()}}
function draw(){const a=document.activeElement,id=a?.id,da=a?.dataset?.a,dv=a?.dataset?.v;
 if(['home','game','done','night'].includes(S.view)&&!kid())S={view:'who'};
 if(S.view==='home'&&over(kid()))S={view:'night'};
 app.innerHTML=VIEW[S.view]();if(S.view==='game')G[S.g].after?.();
 const f=id&&document.getElementById(id)||(da&&[...app.querySelectorAll('[data-a]')].find(b=>b.dataset.a===da&&b.dataset.v===dv));if(f)f.focus({preventScroll:true})}

// ---------- taps ----------
const DO={
 kid(v){DB.cur=v;save();go('home')},add(){go('who',{add:1})},noadd(){go('who')},who(){go('who')},
 age(v){S.nm=document.getElementById('nm').value;S.age=+v;S.err='';draw()},
 make(){const n=document.getElementById('nm').value.trim();S.nm=n;if(!n||!S.age){S.err=n?'Tap an age too.':'Type a name first.';return draw()}
  const k={id:'k'+Date.now().toString(36),name:n,age:S.age,mins:S.age<7?15:20,voice:S.age<7,lv:{},ok:{},sets:{},last:{},plants:[],miss:[],days:{}};DB.kids.push(k);DB.cur=k.id;save();go('home')},
 play(v){start(v)},home(){go('home')},say(){speak(S.q.say||S.q.ask)},check,show,next,
 plant(v){kid().plants.push(v);save();S.planted=v;draw()},up(v){const k=kid();if(v==='yes')k.lv[S.g]=Math.min(3,lvl(k,S.g)+1);k.ok[S.g]=0;save();S.up=v;draw()},
 stop(){const k=kid();k.stop=day();save();go('night',{g:S.g,tip:S.tip})},
 gate(){go('gate',{from:S.view})},leave(){go(kid()&&S.from!=='who'?'home':'who')},forgot(){S.forgot=1;draw()},keep(){S.forgot=0;draw()},
 wipe(){DB.kids=[];DB.cur=null;DB.code='';save();go('who')},
 code(){const c=document.getElementById('code').value.trim();if(!/^\d{4}$/.test(c)){S.err='The code is four digits.';return draw()}if(DB.code&&c!==DB.code){S.err='That is not the code.';return draw()}DB.code=c;save();go('grown',{id:DB.cur,from:S.from})},
 newcode(){DB.code='';save();go('gate',{from:S.from})},
 see(v){S.id=v;S.del=0;draw()},mins(v){me().mins=+v;save();draw()},more(){const k=me(),d=day(),had=k.more?.d===d?k.more.m:0,left=(k.mins+had)*60-used(k);k.more={d,m:had+10+(left<0?Math.ceil(-left/60):0)};k.stop='';save();draw()},
 del(v){if(v==='ask')S.del=1;else{if(v==='yes'){const k=me();DB.kids=DB.kids.filter(x=>x!==k);if(DB.cur===k.id)DB.cur=null;S.id=null;save()}S.del=0}draw()}
};
const me=()=>DB.kids.find(x=>x.id===S.id)||DB.kids[0];
let last=Date.now();
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const{a,v}=b.dataset;last=Date.now();
 if(DO[a])return DO[a](v);if(S.view==='game'&&!S.done&&!UI.walk){UI.run=null;G[S.g].act(S.q,S.w,a,v);S.msg='';draw()}});
app.addEventListener('change',e=>{const t=e.target;if(t.dataset.lv){const k=me();k.lv[t.dataset.lv]=+t.value;k.ok[t.dataset.lv]=0;save()}if(t.id==='voice'){me().voice=t.checked;save()}if(t.id==='money'){DB.money=t.value;save()}});
app.addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.target.id==='code')DO.code();if(e.target.id==='nm')DO.make()}
 if(S.view==='game'&&S.w.n!=null&&!S.done&&!e.target.closest('input')){if(/^\d$/.test(e.key)){DOkey(e.key)}else if(e.key==='Backspace')DOkey('x')}});
const DOkey=v=>{G[S.g].act(S.q,S.w,'key',v);S.msg='';draw()};
let drag=0;
app.addEventListener('pointerdown',e=>{last=Date.now();if(S.view!=='game'||S.done)return;const g=G[S.g];if(!g.hit||!e.target.closest(g.hit))return;e.preventDefault();drag=1;if(g.drag(S.q,S.w,e,true))board()});
addEventListener('pointermove',e=>{if(!drag||S.view!=='game'||S.done)return;if(G[S.g].drag(S.q,S.w,e,false))board()});
for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{drag=0});

// ---------- the sun: counts only while a question is on screen and someone is there ----------
setInterval(()=>{if(S.view!=='game'||document.hidden||Date.now()-last>150000)return;const k=kid();if(!k)return;k.days[day()]=used(k)+5;for(const d of Object.keys(k.days))if(d<day(30))delete k.days[d];save();const s=document.querySelector('.game');if(s)s.style.setProperty('--d',part(k))},5000);

// ---------- begin ----------
if(kid())S={view:DB.kids.length>1?'who':'home'};
draw();
