// The eight games. Each one makes a question, draws it, takes taps, checks the answer and can solve it.
// ---------- shared pieces of a board ----------
const btn=(a,v,html,x='')=>`<button data-a="${a}" data-v="${esc(v)}" ${x}>${html}</button>`;
const pad=w=>`<div class="row" style="justify-content:center"><div class="num" aria-live="polite" aria-label="Your answer">${w.n||'?'}</div></div><div class="pad">${[1,2,3,4,5,6,7,8,9,0].map(n=>btn('key',n,n)).join('')}${btn('key','x','Clear','style="grid-column:span 2;font-size:17px"')}</div>`;
const key=(w,v)=>{w.n=v==='x'?'':(w.n||'').length<3?String(+((w.n||'')+v)):w.n};
const stepper=(lab,a,val,col='')=>`<div class="stepper"><span ${col&&`style="color:${col};font-weight:700"`}>${lab}</span>${btn(a,-1,'−',`aria-label="${lab}: less"`)}<b>${val}</b>${btn(a,1,'+',`aria-label="${lab}: more"`)}</div>`;
// choose some of the given values that add up to n (values may be used once each)
const subset=(vals,n)=>{const o=vals.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);const go=(k,left)=>{if(!left)return[];if(k>=o.length)return null;if(o[k][0]<=left){const r=go(k+1,left-o[k][0]);if(r)return[o[k][1],...r]}return go(k+1,left)};return go(0,n)};
// letters in a jumbled order that does not already spell the word
const mix=(w,ex)=>{let t;do t=shuf([...w,...ex]);while(t.join('').startsWith(w));return t};
const DIR=[[-1,0],[0,1],[1,0],[0,-1]];

// Each game: make a question, set up empty work, draw it, act on a tap, check it, solve it.
const G={
scale:{name:'The Balance',f:'num',n:5,go:'Check',
 make(l,i){
  if(l===0){const n=Math.min(10,3+i+R(3)),k=i>2?ri(1,n-2):0;return{l,left:{pears:n},fix:k,need:n-k,tiles:[1,2,3,4,5],ask:k?`There are ${n} pears on the left. Add weights until both sides match.`:`Make both sides weigh the same. Each pear weighs 1.`,lab:k?`${k} + ? = ${n}`:`making ${n}`}}
  if(l===1){const a=ri(6,18+i*2),b=ri(3,14),k=i>2?ri(4,12):0,n=a+b,kk=k<n-2?k:0;return{l,left:{txt:[a,b]},fix:kk,need:n-kk,tiles:[20,10,10,5,5,2,2,1,1],ask:'Add weights on the right until the scale is level.',lab:`${a} + ${b}`}}
  if(l===2){const a=ri(3,9),b=ri(4,9),n=a*b,k=i>2?Math.min(n-3,ri(5,20)):0;return{l,left:{txt:[`${a} × ${b}`]},fix:k,need:n-k,tiles:[50,20,10,10,5,5,2,2,1,1],ask:`The left side weighs ${a} × ${b}. Make the right side match.`,lab:`${a} × ${b}`}}
  const x=ri(3,12),a=ri(2,4)+(i>2?2:0),c=i>2?ri(1,2):0,d=i>2?ri(1,9)+(a-c)*x:0,b=i>2?d-(a-c)*x:ri(1,15);
  return{l,left:{box:a,txt:b?[b]:[]},right:{box:c,txt:[i>2?d:a*x+b]},x,ask:'The scale is level. Every box weighs the same. How heavy is one box?',lab:`${a}▢ + ${b} = ${c?c+'▢ + ':''}${i>2?d:a*x+b}`}},
 init:q=>q.x?{n:''}:{on:[]},
 load(q,w){const v=+w.n||0;if(q.x){const t=w.tested;return t==null?[1,1]:[q.left.box*t+sum(q.left.txt),q.right.box*t+sum(q.right.txt)]}
  return[q.need+q.fix,q.fix+sum(w.on.map(i=>q.tiles[i]))]},
 draw(q,w){const[a,b]=this.load(q,w),d=b-a,ang=Math.sign(d)*Math.min(11,3+Math.abs(d)*1.2),y=Math.sin(ang*Math.PI/180)*118;
  const block=(x,y,t,f='#3f5a66')=>P(`M${x-17} ${y}l3-23h28l3 23z`,f)+P(`M${x+7} ${y-23}h7l3 23h-8z`,SH)+T(x,y-4,t,18,'#fff');
  const wide=(x,y,t)=>B(x-42,y-30,84,30,'#3f5a66',5)+B(x-42,y-8,84,8,SH,3)+T(x,y-8,t,21,'#fff');
  const box=(x,y)=>B(x-14,y-27,28,27,'#d9a05f',3)+B(x+6,y-27,8,27,SH)+T(x-1,y-6,'?',18);
  const stack=(items,cx)=>{const per=items.length>6?4:3;return items.map((f,i)=>{const row=Math.floor(i/per),inrow=Math.min(per,items.length-row*per);return f(cx+(i%per-(inrow-1)/2)*(per===4?33:36),-row*28)}).join('')};
  const side=s=>[...Array(s.box||0).fill((x,y)=>box(x,y)),...(s.txt||[]).map(t=>(x,y)=>block(x,y,t))];
  let l,r;
  if(q.left.pears){const n=q.left.pears;l=[...Array(n)].map((_,i)=>{const per=n>6?4:3,row=Math.floor(i/per),m=Math.min(per,n-row*per);return pear((i%per-(m-1)/2)*25,-12-row*23,.92)}).join('')}
  else if(q.left.txt?.length===1&&!q.left.box)l=wide(0,0,q.left.txt[0]);else l=stack(side(q.left),0);
  r=q.x?stack(side(q.right),0):stack([...(q.fix?[(x,y)=>block(x,y,q.fix,'#a5562f')]:[]),...w.on.map(i=>(x,y)=>block(x,y,q.tiles[i]))],0);
  const o=UI.ang||0,oy=Math.sin(o*Math.PI/180)*118;UI.next=[ang,y];UI.ang=ang;
  const pan=(x,s,c)=>`<g class="beam pan" data-s="${s}" style="transform:translateY(${s*oy}px)">${L(`M${x} 74 ${x-66} 178M${x} 74l66 104`,'#8b5a34',2.5)}<g transform="translate(${x} 178)">${c}</g>${P(`M${x-74} 178h148q-10 20-74 20t-74-20z`,'#e6b753')+P(`M${x+30} 178h44q-8 18-60 20 20-6 16-20z`,SH)}</g>`;
  return svg(E(200,284,92,8,SH)+B(191,66,18,206,'#8b5a34',5)+B(201,66,8,206,SH)+P('M130 284q4-22 70-22t70 22z','#6f4526')+pan(82,-1,l)+pan(318,1,r)+`<g class="beam" id="beam" style="transform-origin:200px 74px;transform:rotate(${o}deg)">${B(74,68,252,12,'#c8912f',6)}${B(74,75,252,5,SH,2)}</g>`+C(200,74,12,'#e6b753'),400,294,'role="img" aria-label="A balance scale. '+(d?d>0?'The right side is heavier.':'The left side is heavier.':'It is level.')+'" style="width:min(100%,520px)"').replace('0 0 400 294','0 44 400 250')
  +(q.x?pad(w):`<div class="set" role="group" aria-label="Weights">${q.tiles.map((t,i)=>btn('tog',i,t,`class="tile" aria-pressed="${w.on.includes(i)}" aria-label="Weight ${t}"`)).join('')}</div>`)},
 after(){requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.getElementById('beam');if(!b||!UI.next)return;b.style.transform=`rotate(${UI.next[0]}deg)`;document.querySelectorAll('.pan').forEach(p=>p.style.transform=`translateY(${p.dataset.s*UI.next[1]}px)`)}))},
 act(q,w,a,v){if(a==='tog'){v=+v;w.on=w.on.includes(v)?w.on.filter(x=>x!==v):[...w.on,v]}if(a==='key'){key(w,v);w.tested=null}},
 check(q,w){if(q.x){if(!w.n)return{msg:'Type a number for the box first.',free:1};w.tested=+w.n;return{ok:+w.n===q.x,msg:+w.n===q.x?`Yes. Put ${q.x} in every box and both sides weigh ${q.left.box*q.x+sum(q.left.txt)}.`:`If a box weighs ${+w.n}, the scale tips. Is ${+w.n} too heavy or too light?`}}
  const[a,b]=this.load(q,w);if(b===q.fix)return{msg:'Tap a weight to put it on the scale.',free:1};
  return a===b?{ok:1,msg:`Level. ${[...(q.fix?[q.fix]:[]),...w.on.map(i=>q.tiles[i])].join(' + ')} ${w.on.length+(q.fix?1:0)>1?'makes':'matches'} ${a}.`}:{msg:b>a?'The right side is heavier. Take something off, or swap it for a smaller weight.':'The left side is still heavier. What could you add?'}},
 solve:q=>q.x?{n:String(q.x),tested:q.x}:{on:subset(q.tiles,q.need)},
 tell:q=>q.x?`One box weighs ${q.x}. Take the same amount off both sides until only boxes and one number are left.`:`Here is one way to make ${q.need+q.fix}.`},

beds:{name:'Garden Beds',f:'num',n:5,go:'Check',
 make(l,i){
  if(l===0){const n=[[3,4],[5,6],[6,8],[8,9],[10,12]][i][R(2)];return{l,rows:6,cols:8,area:n,ask:`Make a bed for ${n} carrots. One carrot grows in each square.`,lab:`a bed of ${n}`}}
  if(l===1){const r=ri(2+(i>>1),3+i),c=ri(2+(i>>1),4+i);return{l,rows:8,cols:9,r,c,ask:`Plant ${r} rows with ${c} carrots in each row. How many carrots is that?`,lab:`${r} rows of ${c}`}}
  if(l===2){const n=[12,[16,18][R(2)],[20,24][R(2)],[30,24][R(2)],[36,40][R(2)]][i],need=i<2?2:3;return{l,rows:10,cols:12,area:n,need,ask:`Find ${need} different beds that each hold ${n} carrots.`,lab:`beds of ${n}`}}
  if(i<3){const r=ri(2,5+i),c=ri(r+1,9+i);return{l,rows:10,cols:12,area:r*c,per:2*(r+c),ask:`The bed covers ${r*c} squares. The fence all the way round it is ${2*(r+c)} squares long. Make the bed.`,lab:`area ${r*c}, fence ${2*(r+c)}`}}
  const h=ri(9,16);return{l,rows:10,cols:12,per:2*h,area:Math.floor(h/2)*Math.ceil(h/2),max:1,ask:`Your fence is ${2*h} squares long, and you must use all of it. Make the biggest bed you can.`,lab:`biggest bed, fence ${2*h}`}},
 init:q=>({r:1,c:1,n:'',found:[]}),
 draw(q,w){const s=30,W=q.cols*s,H=q.rows*s;let g=B(0,0,W+8,H+8,'#6f9e4c',10);
  for(let r=0;r<q.rows;r++)for(let c=0;c<q.cols;c++){const on=r<w.r&&c<w.c;g+=B(4+c*s+1,4+r*s+1,s-2,s-2,on?'#7a4b2e':'#83b35c',4)+(on&&q.l<2?carrot(4+c*s+s/2,4+r*s+9,.72):on?C(4+c*s+s/2,4+r*s+s/2,3.5,'#ee7d2b'):'')}
  g+=`<rect x="4" y="4" width="${w.c*s}" height="${w.r*s}" fill="none" stroke="#fffaf0" stroke-width="4" rx="4"/>`;
  return svg(g,W+8,H+8,`id="grid" role="img" aria-label="A garden bed with ${w.r} rows and ${w.c} in each row" style="width:min(100%,${q.cols*40}px);touch-action:none;cursor:pointer"`)
  +`<div class="row" style="justify-content:center">${stepper('Rows','rows',w.r)}${stepper('In each row','cols',w.c)}</div>`
  +(q.need?`<p>${w.found.length?'Found: '+w.found.map(f=>`${f[0]} × ${f[1]}`).join(', '):'Nothing found yet.'}</p>`:'')+(q.r?pad(w):'')},
 drag(q,w,e){const g=document.getElementById('grid').getBoundingClientRect(),cl=(v,m)=>Math.max(1,Math.min(m,v));const c=cl(Math.ceil((e.clientX-g.left)/g.width*q.cols),q.cols),r=cl(Math.ceil((e.clientY-g.top)/g.height*q.rows),q.rows);if(c===w.c&&r===w.r)return false;w.c=c;w.r=r;return true},hit:'#grid',
 act(q,w,a,v){if(a==='rows')w.r=Math.max(1,Math.min(q.rows,w.r+ +v));if(a==='cols')w.c=Math.max(1,Math.min(q.cols,w.c+ +v));if(a==='key')key(w,v)},
 check(q,w){const A=w.r*w.c,F=2*(w.r+w.c);
  if(q.r){if(w.r!==q.r||w.c!==q.c)return w.r===q.c&&w.c===q.r?{msg:`That is ${w.r} rows with ${w.c} in each. Turn it round: ${q.r} rows with ${q.c} in each.`}:{msg:`Your bed has ${w.r} ${w.r>1?'rows':'row'} with ${w.c} in each. Look at the question again.`};
   if(!w.n)return{msg:'The bed is right. Now type how many carrots there are.',free:1};return +w.n===A?{ok:1,msg:`Yes. ${q.r} rows of ${q.c} make ${A}.`}:{msg:'The bed is right. Count the carrots one row at a time.'}}
  if(q.need){if(A!==q.area)return{msg:`${w.r} × ${w.c} holds ${A}. You need ${q.area}.`};if(w.found.some(f=>f[0]===w.r&&f[1]===w.c))return{msg:'You already have that one. Try a different number of rows.',free:1};w.found.push([w.r,w.c]);return w.found.length>=q.need?{ok:1,msg:`Yes. ${w.found.map(f=>f.join(' × ')).join(', ')} all make ${q.area}.`}:{msg:`${w.r} × ${w.c} works. Now find another way.`,free:1}}
  if(q.per){if(F!==q.per)return{msg:`That fence would be ${F} long. You need ${q.per}.`};if(A!==q.area)return{msg:q.max?`The fence is right and the bed holds ${A}. A bigger bed is possible.`:`The fence is right, but the bed covers ${A} squares, not ${q.area}.`};return{ok:1,msg:q.max?`Yes, ${A} squares. The closer to a square, the more a fence can hold.`:`Yes. ${w.r} × ${w.c} covers ${A}, and the fence is ${F}.`}}
  return A===q.area?{ok:1,msg:`Yes. ${w.r} ${w.r>1?'rows':'row'} of ${w.c} is ${A} carrots.`}:{msg:`That bed holds ${A}. You need ${A>q.area?'fewer':'more'}.`}},
 solve(q){const all=[];for(let r=1;r<=q.rows;r++)for(let c=1;c<=q.cols;c++)if(q.r?r===q.r&&c===q.c:r*c===q.area&&(!q.per||2*(r+c)===q.per))all.push([r,c]);const m=all.sort((a,b)=>Math.abs(a[0]-a[1])-Math.abs(b[0]-b[1]))[0];
  return{r:m[0],c:m[1],n:q.r?String(q.r*q.c):'',found:q.need?all.slice(1,q.need):[]}},
 tell:(q,w)=>q.need?`${[...w.found,[w.r,w.c]].map(f=>f.join(' × ')).join(', ')} all make ${q.area}.`:`${w.r} rows of ${w.c} is ${w.r*w.c}.`},

word:{name:'Word Blocks',f:'wor',n:5,go:'Check',
 make(l,i,no){
  if(l<2){const W=l?W1:W0,w=W[(no*5+i)%W.length],ex=shuf('aeioubdgmnprst'.split('').filter(c=>!w.includes(c))).slice(0,l?1:2);return{l,pic:w,ans:[...w],tiles:mix(w,ex),ask:'Spell the picture.',say:`Spell the word. ${w}.`,lab:w}}
  if(l===2){const[w,c]=W2[(no*5+i)%W2.length];return{l,ans:[...w],tiles:mix(w,[]),ask:c,say:`${c} The word is: ${w}.`,lab:w}}
  const[p,c]=W3[(no*5+i)%W3.length],a=p.split(' ');return{l,ans:a,tiles:shuf([...a,...shuf(Object.keys(PART).filter(k=>!a.some(z=>PART[z]===PART[k]))).slice(0,2)]),ask:c,say:c+' Build the word from its parts.',lab:a.join('')}},
 init:q=>({s:q.ans.map(()=>null)}),
 draw(q,w){const nx=w.s.indexOf(null);return(q.pic?svg(PIC[q.pic],100,100,`role="img" aria-label="A picture to spell" style="width:min(46vw,190px)"`):'')
  +`<div class="set" style="gap:6px" role="group" aria-label="Your word">${w.s.map((t,i)=>btn('back',i,t==null?'&nbsp;':q.tiles[t],`class="slot ${t==null?'':'set1'} ${q.l===3?'part':''}" aria-label="Space ${i+1}${t==null?', empty':', '+q.tiles[t]}" ${i===nx?'style="outline:3px dashed var(--line);outline-offset:-3px"':''}`)).join('')}</div>`
  +`<div class="set" role="group" aria-label="Blocks">${q.tiles.map((t,i)=>btn('put',i,t,`class="tile" aria-pressed="${w.s.includes(i)}"`)).join('')}</div>`},
 act(q,w,a,v){v=+v;if(a==='back')w.s[v]=null;if(a==='put'){const at=w.s.indexOf(v);if(at>=0)w.s[at]=null;else{const e=w.s.indexOf(null);if(e>=0)w.s[e]=v}}},
 check(q,w){if(w.s.includes(null))return{msg:'Fill every space first.',free:1};const bad=w.s.map((t,i)=>q.tiles[t]!==q.ans[i]?i:-1).filter(i=>i>=0);
  if(!bad.length)return{ok:1,msg:q.l===3?q.ans.join('')+': '+q.ans.map(p=>`${p} = ${PART[p]}`).join(', ')+'.':`Yes, ${q.ans.join('')}.`};
  bad.forEach(i=>w.s[i]=null);return{msg:q.ans.length===bad.length?(q.l===3?'Not those parts. Which part means the main idea?':'Not yet. Say the word slowly. What do you hear first?'):`The ones still standing are right. Think again about the ${bad.length>1?'empty spaces':'empty space'}.`}},
 solve(q){const used=[];return{s:q.ans.map(a=>{const i=q.tiles.findIndex((t,k)=>t===a&&!used.includes(k));used.push(i);return i})}},
 tell:q=>q.l===3?q.ans.map(p=>`${p} = ${PART[p]}`).join(', ')+'.':`This is how to spell it: ${q.ans.join(', ')}.`},

read:{name:'Find the Sentence',f:'wor',n:4,go:'Check',
 make(l,i,no){const p=READ[l][(no*2+(i>>1))%READ[l].length],[ask,a]=p[2+i%2];return{l,t:p[0],s:p[1],ask,a,say:l<2?`${p[1].join(' ')} … ${ask} Tap the sentence that tells you.`:`${ask}`,lab:p[0]}},
 init:()=>({p:-1}),
 draw:(q,w)=>`<h2 style="font-size:21px">${q.t}</h2><div class="sent" role="group" aria-label="Tap the sentence that answers the question">${q.s.map((s,i)=>btn('p',i,s,`aria-pressed="${w.p===i}"`)).join('')}</div>`,
 act(q,w,a,v){if(a==='p')w.p=+v},
 check(q,w){if(w.p<0)return{msg:'Read it all, then tap the sentence that tells you.',free:1};return w.p===q.a?{ok:1,msg:'Yes. That is the sentence that tells you.'}:{msg:'That sentence is about something else. Read the question again, slowly.'}},
 solve:q=>({p:q.a}),tell:()=>'This is the sentence that tells you. Read the question once more and see how they fit.'},

snail:{name:'Snail’s Path',f:'puz',n:4,go:'Go',
 sim(q,p){let[r,c]=q.start,d=q.dir,got=!q.berry;const st=[{r,c,d,k:-1}],free=(r,c)=>r>=0&&c>=0&&r<q.n&&c<q.n&&!q.rocks.some(z=>z[0]===r&&z[1]===c);
  for(let t=0;t<(q.rep?12:1)&&p.length;t++)for(let k=0;k<p.length;k++){const m=p[k];if(m==='L')d=(d+3)%4;else if(m==='R')d=(d+1)%4;else{if(m!=='F')d=+m;const nr=r+DIR[d][0],nc=c+DIR[d][1];if(!free(nr,nc)){st.push({r,c,d,k});return{st,end:'bump',k}}r=nr;c=nc}
   st.push({r,c,d,k});if(q.berry&&r===q.berry[0]&&c===q.berry[1]){got=true;st.at(-1).got=1}if(got&&r===q.goal[0]&&c===q.goal[1])return{st,end:'home',k}}
  return{st,end:got?'short':'berry'}},
 path(q){const ks=q.rel?['F','L','R']:['0','1','2','3'],id=s=>[s.r,s.c,q.rel?s.d:0,s.g].join();const s0={r:q.start[0],c:q.start[1],d:q.dir,g:q.berry?0:1,p:[]},seen={[id(s0)]:1},Q=[s0];
  while(Q.length){const s=Q.shift();if(s.g&&s.r===q.goal[0]&&s.c===q.goal[1])return s.p;for(const m of ks){let{r,c,d,g}=s;if(m==='L')d=(d+3)%4;else if(m==='R')d=(d+1)%4;else{if(m!=='F')d=+m;r+=DIR[d][0];c+=DIR[d][1];if(r<0||c<0||r>=q.n||c>=q.n||q.rocks.some(z=>z[0]===r&&z[1]===c))continue}
   if(q.berry&&r===q.berry[0]&&c===q.berry[1])g=1;const t={r,c,d,g,p:[...s.p,m]};if(!seen[id(t)]){seen[id(t)]=1;Q.push(t)}}}return null},
 make(l,i){for(let tries=0;;tries++){
  const n=[4,5,5,6][l],cells=shuf([...Array(n*n)].map((_,k)=>[Math.floor(k/n),k%n]));
  const q={l,n,start:cells[0],dir:1,rocks:[],rel:l>1,rep:l===3};
  if(l<3){q.goal=cells[1];if(l===1)q.berry=cells[2];q.rocks=cells.slice(3,3+[[0,2,3,4],[4,5,6,7],[4,5,6,7]][l][i]);if(l===2)q.dir=R(4);const p=this.path(q);if(!p||(tries<400&&(p.length<[2,4,5][l]+i||p.length>[8,13,14][l])))continue;q.sol=p;q.slots=p.length+(l?3:2)}
  else{const len=i<2?3:4,p=[...Array(len)].map(()=>pick(['F','F','L','R']));if(!p.includes('F')||!/[LR]/.test(p.join(''))||/LR|RL/.test(p.join('')+p[0]))continue;
   q.dir=R(4);q.goal=[-1,-1];const sm=this.sim(q,p);const at={};let far=-1;sm.st.forEach((s,k)=>{if(at[s.r+','+s.c]==null){at[s.r+','+s.c]=k;if(p[s.k]==='F'&&k>len*2-1&&s.r!==q.start[0]&&s.c!==q.start[1])far=k}});if(far<0)continue;const g=sm.st[far];q.goal=[g.r,g.c];
   const way=sm.st.slice(0,far+1);q.rocks=cells.filter(z=>!way.some(s=>s.r===z[0]&&s.c===z[1])).slice(0,8+i);q.sol=p;q.slots=len}
  q.ask=[`Plan a path to the lettuce, then press Go.`,`Fetch the berry first, then go to the lettuce.`,`Plan the whole path to the lettuce. The snail moves forward, or turns on the spot.`,`Use up to ${q.slots} steps. The snail repeats them again and again until it reaches the lettuce.`][l];q.lab=['a short path','berry, then lettuce','forward and turns','a repeating plan'][l];return q}},
 init:()=>({p:[],bad:-1}),
 ico(m){const a={0:'M12 20V5M5 12l7-7 7 7',1:'M4 12h15M12 5l7 7-7 7',2:'M12 4v15M5 12l7 7 7-7',3:'M20 12H5M12 5l-7 7 7 7',F:'M12 21V5M5 12l7-7 7 7',L:'M19 20v-7q0-6-6-6H5M10 2 5 7l5 5',R:'M5 20v-7q0-6 6-6h8M14 2l5 5-5 5'}[m];return svg(L(a,'var(--ink)',3),24,24,'width="28" aria-hidden="true"')},
 nm:{0:'up',1:'right',2:'down',3:'left',F:'forward',L:'turn left',R:'turn right'},
 tf(s){const x=s.c*60+6,y=s.r*60+6;return`transform:translate(${x+30}px,${y+30}px) ${['rotate(-90deg)','','rotate(90deg)','scaleX(-1)'][s.d]}`},
 draw(q,w){const s=60,W=q.n*s+12;let g=B(0,0,W,W,'#5f9c55',16);for(let r=0;r<q.n;r++)for(let c=0;c<q.n;c++)g+=B(6+c*s+2,6+r*s+2,s-4,s-4,(r+c)%2?'#8cc474':'#98cd80',8);
  const at=(p,b)=>`<g transform="translate(${6+p[1]*s} ${6+p[0]*s})">${b}</g>`,run=UI.run;
  q.rocks.forEach(p=>g+=at(p,E(32,46,24,7,SH)+P('M8 46q-2-16 10-24 12-10 24-2 14 8 10 26-22 6-44 0z','#8d9298')+P('M40 20q14 8 12 26-8 2-16 2 10-10 4-28z',SH)+P('M18 26q6-8 16-6-8 4-10 10z',HI)));
  g+=at(q.goal,E(30,48,22,5,SH)+P('M30 50Q4 48 8 24q8 2 10 6 0-14 12-20 12 6 12 20 2-4 10-6 4 24-22 26z','#4fa04a')+P('M30 50V20M30 44q-10-2-14-12M30 44q10-2 14-12','none','stroke="#cfeaa8" stroke-width="3" stroke-linecap="round"'));
  if(q.berry&&!run?.got)g+=at(q.berry,E(30,48,14,4,SH)+C(24,36,9,'#c93650')+C(37,37,9,'#b02c44')+C(30,25,9,'#d94560')+C(27,22,2.5,HI)+L('M30 17q0-6 6-8','#3f7a3a',3));
  const p=run?.s||{r:q.start[0],c:q.start[1],d:q.dir};
  g+=`<g class="snl" id="snl" style="${this.tf(p)}"><g transform="translate(-26 -32) scale(.54)">${SNAIL}</g>${q.rel?P('M23-10l14 10-14 10z','#fffaf0','stroke="#17303a" stroke-width="3" stroke-linejoin="round"'):''}</g>`;
  const now=run?.s?.k??-1;
  return svg(g,W,W,`role="img" aria-label="${this.words(q)}" style="width:min(100%,${[320,370,370,400][q.l]}px)"`)
  +`<div class="plan" role="group" aria-label="Your plan">${w.p.map((m,k)=>btn('rm',k,this.ico(m),`class="cmd ${k===now?'now':k===w.bad?'bad':''}" aria-label="Step ${k+1}: ${this.nm[m]}. Tap to remove"`)).join('')}${q.slots-w.p.length>0?'<span class="hole"></span>'.repeat(Math.min(q.slots-w.p.length,q.rep?9:1)):''}</div>`
  +`<div class="set">${(q.rel?['L','F','R']:['3','0','2','1']).map(m=>btn('step',m,this.ico(m),`class="tile" style="display:grid;place-items:center;min-width:64px" aria-label="Add ${this.nm[m]}"`)).join('')}${btn('clr','','Clear','class="btn line" style="min-height:56px"')}</div>`},
 words(q){const z=p=>`row ${p[0]+1}, column ${p[1]+1}`;return`A ${q.n} by ${q.n} garden. The snail is at ${z(q.start)}, facing ${this.nm[q.dir]}. The lettuce is at ${z(q.goal)}. ${q.berry?'The berry is at '+z(q.berry)+'. ':''}${q.rocks.length?'Rocks at '+q.rocks.map(z).join('; ')+'.':''}`},
 act(q,w,a,v){w.bad=-1;if(a==='step'&&w.p.length<q.slots)w.p.push(v);if(a==='rm')w.p.splice(+v,1);if(a==='clr')w.p=[]},
 check(q,w){if(!w.p.length)return{msg:'Tap the arrows to make a plan first.',free:1};const s=this.sim(q,w.p);w.bad=s.end==='bump'?s.k:-1;return{ok:s.end==='home',run:s.st,msg:{home:q.rep?'It arrived. A short plan, repeated, went a long way.':`It arrived in ${s.st.length-1} steps.`,bump:`The snail could not go that way at step ${s.k+1}. Change that part of the plan.`,short:q.rep?'It went round and round without arriving. Watch what one repeat does.':'The snail stopped before the lettuce. What comes next?',berry:'The snail still needs the berry.'}[s.end]}},
 solve:q=>({p:[...q.sol],bad:-1}),tell:()=>'Here is a plan that works. Press Go to watch it.'},

tiles:{name:'What Comes Next?',f:'puz',n:5,go:'Check',
 art(m){const f=['#2f6d8f','#f0b429','#d9583c'][m.c],one={leaf:P('M50 6Q94 50 50 94 6 50 50 6z',f)+P('M50 6Q94 50 50 94z',SH)+L('M50 20v64','#fff',4),drop:P('M50 4q36 44 36 60a36 36 0 0 1-72 0q0-16 36-60z',f)+P('M50 4q36 44 36 60a36 36 0 0 1-36 36z',SH),star:P('M50 6 63 37l32 3-24 21 7 32-28-17-28 17 7-32L5 40l32-3z',f)+P('M50 6 63 37l32 3-24 21 7 32-28-17z',SH),moon:P('M66 6a46 46 0 1 0 22 64A40 40 0 0 1 66 6z',f)+P('M18 72a46 46 0 0 0 70-2 44 44 0 0 1-70 2z',SH),block:B(10,10,80,80,f,14)+P('M50 10h26q14 0 14 14v52q0 14-14 14H50z',SH),arrow:P('M50 6 90 48H66v46H34V48H10z',f)+P('M50 6 90 48H66v46H50z',SH)}[m.s];
  const n=m.n||1,z=[0,.8,.44,.4][n],at=[0,[[10,10]],[[4,28],[52,28]],[[30,6],[6,52],[54,52]]][n];return svg(`<g transform="rotate(${(m.r||0)*90} 50 50)">${at.map(([x,y])=>`<g transform="translate(${x} ${y}) scale(${z})">${one}</g>`).join('')}</g>`)},
 en:m=>`${m.n>1?m.n+' ':''}${['blue','yellow','red'][m.c]} ${m.n>1?m.s==='leaf'?'leaves':m.s+'s':m.s}${m.r?', turned '+['','right','down','left'][m.r]:''}`,
 make(l,i){const S=shuf(['leaf','drop','star','moon','block']),K3=shuf([0,1,2]);let seq,why,big=l>1;
  if(l===0){const u=['ab','ab','abc','aab','abb'][i],t={a:{s:S[0],c:K3[0]},b:{s:S[1],c:K3[1]},c:{s:S[2],c:K3[2]}};seq=[...Array(u.length===2?6:7)].map((_,k)=>t[u[k%u.length]]);why='The same group repeats again and again.'}
  else if(l===1){const k=i%3;if(k===0){seq=[...Array(7)].map((_,j)=>({s:S[j%2],c:K3[j%3]}));why='The shape changes every time. The colors go round in a group of three.'}
   else if(k===1){seq=[...Array(7)].map((_,j)=>({s:S[j%2],c:K3[0],n:1+j%3}));why='The number goes 1, 2, 3 and starts again, while the shape swaps each time.'}
   else{seq=[...Array(7)].map((_,j)=>({s:'arrow',c:K3[j%2],r:j%4}));why='The arrow makes a quarter turn each time, and the color swaps.'}}
  else if(l===2){seq=[...Array(9)].map((_,j)=>{const r=j/3|0,c=j%3;return i%2?{s:S[r],c:K3[0],n:c+1}:{s:S[r],c:K3[c]}});why=i%2?'Each row keeps its shape. Each column keeps its number.':'Each row keeps its shape. Each column keeps its color.'}
  else if(i%2){const o=R(4);seq=[...Array(9)].map((_,j)=>{const r=j/3|0,c=j%3;return{s:'arrow',c:K3[r],r:(o+r+c)%4,n:1}});why='Each row keeps its color. The arrow makes a quarter turn with every step right and every step down.'}
  else{seq=[...Array(9)].map((_,j)=>{const r=j/3|0,c=j%3;return{s:S[(r+c)%3],c:K3[(r-c+3)%3],n:c+1}});why='Every row has all three shapes and all three colors. Each column keeps its number.'}
  const ans=seq.at(-1),k=m=>JSON.stringify([m.s,m.c,m.n||1,m.r||0]),o=[ans],want=[3,4,4,6][l];
  for(let g=0;o.length<want&&g<400;g++){const m={...ans},v=pick(seq),v2=pick(seq);if(l===0){Object.assign(m,g<40?v:{s:pick(S),c:R(3)})}else{const f=pick(['s','c','n','r'].filter(x=>seq.some(z=>(z[x]??-1)!==(ans[x]??-1))));m[f]=v[f];if(R(2)){const h=pick(['s','c','n','r'].filter(x=>x in ans));m[h]=v2[h]}}
   if(!o.some(z=>k(z)===k(m)))o.push(m)}
  const opt=shuf(o);return{l,big,seq:seq.slice(0,-1),opt,a:opt.indexOf(ans),why,ask:big?'Which one belongs in the empty square?':'What comes next?',lab:big?'a square of patterns':'a pattern in a row'}},
 init:()=>({p:-1}),
 draw(q,w){const cell=m=>`<div class="cell" role="img" aria-label="${this.en(m)}">${this.art(m)}</div>`,hole=`<div class="cell q" ${w.p<0?'aria-label="Empty"':''}>${w.p<0?'?':this.art(q.opt[w.p])}</div>`;
  return`<div class="${q.big?'mat':'seq'}">${q.seq.map(cell).join('')}${hole}</div><div class="opt" role="group" aria-label="Choose one">${q.opt.map((m,i)=>btn('p',i,this.art(m),`aria-pressed="${w.p===i}" aria-label="${this.en(m)}"`)).join('')}</div>`},
 act(q,w,a,v){if(a==='p')w.p=+v},
 check(q,w){if(w.p<0)return{msg:'Choose one to try it in the gap.',free:1};return w.p===q.a?{ok:1,msg:'Yes. '+q.why}:{msg:q.big?'Not that one. Look along a row, then down a column. What stays the same?':'Not that one. Say the pattern out loud from the start.'}},
 solve:q=>({p:q.a}),tell:q=>q.why},

shop:{name:'Market Stall',f:'wld',n:5,go:'Check',
 GOODS:[['toy bus','bus'],['cup','cup'],['hat','hat'],['fish','fish'],['shell','shell'],['toy boat','boat'],['map','map'],['box','box'],['star','star']],
 make(l,i){const m=MONEY[DB.money]||MONEY.USD,y=m.s,g=shuf(this.GOODS),all=[...m.c,...m.b];
  if(l===0){const p=ri(2+i,5+i*2);return{l,items:[[...g[0],p]],need:p,un:all.filter(v=>v<=10),ask:`The ${g[0][0]} costs ${y}${p}. Put down exactly that much.`,lab:`paying ${y}${p}`}}
  if(l===1){const a=ri(5,12+i*5),b=ri(4,10+i*4);return{l,items:[[...g[0],a],[...g[1],b]],need:a+b,un:all.filter(v=>v<=50),ask:`Buy the ${g[0][0]} and the ${g[1][0]}. Put down exactly the right money.`,lab:`${y}${a} + ${y}${b}`}}
  if(l===2){const pay=i<2?50:100,p=ri(pay*.25|0,pay-6);return{l,items:[[...g[0],p]],need:pay-p,pay,p,un:all.filter(v=>v<=50),ask:`You are the shopkeeper. The ${g[0][0]} costs ${y}${p} and the customer gives you ${y}${pay}. Give the change.`,lab:`change from ${y}${pay} for ${y}${p}`}}
  if(i%2){const u=ri(4,14),a=ri(2,4),b=a+ri(1,3);return{l,items:[[g[0][0]+'s',g[0][1],u*a,`${a} for `]],need:u*b,un:all.filter(v=>v<=100),ask:`${a} ${g[0][1]==='box'?'boxes':g[0][1]==='bus'?'toy buses':g[0][1]==='fish'?'fish':g[0][0]+'s'} cost ${y}${u*a}. Pay for ${b} at the same price each.`,why:`One costs ${y}${u}, so ${b} cost ${y}${u*b}.`,lab:`${a} cost ${y}${u*a}, so ${b} cost…`}}
  const[o,step]=pick([[10,10],[20,5],[25,4],[50,2]]),p=step*ri(Math.ceil(12/step),Math.floor(120/step)),n=p*(100-o)/100;return{l,items:[[...g[0],p]],need:n,un:all.filter(v=>v<=100),ask:`The ${g[0][0]} was ${y}${p}. Today it is ${o}% off. Pay the new price.`,why:`${o}% of ${y}${p} is ${y}${p-n}, so you pay ${y}${n}.`,lab:`${o}% off ${y}${p}`}},
 init:()=>({c:[]}),
 coin(v){const m=MONEY[DB.money]||MONEY.USD;if(m.c.includes(v)){const s=[46,50,54,58,62][m.c.indexOf(v)]||54;return svg(C(33,36,30,'#8f6b1f')+C(33,33,30,v>=10?'#d9b04a':v>=5?'#e3c46a':'#c9ccd0')+`<circle cx="33" cy="33" r="24" fill="none" stroke="${SH}" stroke-width="3"/>`+T(33,41,v,23),66,68,`width="${s}" aria-hidden="true"`)}
  const f={1:'#b9cfa4',2:'#c8c0a0',5:'#a9c7b0',10:'#e8b98a',20:'#e9a08c',50:'#e58f94',100:'#b7a4d8'}[v]||'#bcd';return svg(B(1,1,94,50,f,5)+B(6,6,84,40,'none',3)+`<rect x="6" y="6" width="84" height="40" rx="3" fill="none" stroke="${SH}" stroke-width="3"/>`+C(48,26,17,HI)+T(48,34,m.s+v,22),96,52,'width="84" aria-hidden="true"')},
 draw(q,w){const y=(MONEY[DB.money]||MONEY.USD).s;return`<div class="goods">${q.items.map(([n,p,c,pre])=>`<figure>${svg(PIC[p])}<figcaption>${pre||''}${y}${c}</figcaption></figure>`).join('')}</div>
  <div class="count" role="group" aria-label="Money you put down">${w.c.length?w.c.map((v,i)=>btn('off',i,this.coin(v),`class="coin" aria-label="${v}. Tap to take it back"`)).join(''):`<span class="note">${q.pay?'Put the change here.':'Put your money here.'}</span>`}</div>
  <div class="set" role="group" aria-label="Your money">${q.un.map(v=>btn('coin',v,this.coin(v),`class="coin" aria-label="Add ${v}"`)).join('')}</div>`},
 act(q,w,a,v){if(a==='coin'&&w.c.length<24)w.c=[...w.c,+v].sort((a,b)=>b-a);if(a==='off')w.c.splice(+v,1)},
 check(q,w){const y=(MONEY[DB.money]||MONEY.USD).s,s=sum(w.c);if(!s)return{msg:'Tap some money to put it down.',free:1};if(s===q.need)return{ok:1,msg:q.why?'Yes. '+q.why:q.pay?`Yes. ${y}${q.p} and ${y}${s} make ${y}${q.pay}.`:`Yes, that is ${y}${s} exactly.`};
  return{msg:q.l===0?`You put down ${y}${s}. It costs ${y}${q.need}.`:q.pay?`${y}${q.p} and your ${y}${s} make ${y}${q.p+s}. It should come to ${y}${q.pay}.`:`You put down ${y}${s}. That is ${s>q.need?'too much':'not enough'}.`}},
 solve(q){let n=q.need;const c=[];for(const v of[...q.un].sort((a,b)=>b-a))while(n>=v){c.push(v);n-=v}return{c}},
 tell:q=>q.why||(q.pay?`Count up from ${q.p} to ${q.pay}. That is the change.`:`Start with the biggest money that fits, then add smaller pieces.`)},

clock:{name:'Clock Tower',f:'wld',n:5,go:'Check',
 H:['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven'],
 dg:t=>`${Math.floor(t/60)%12||12}:${String(t%60).padStart(2,'0')}`,
 wd(t){t%=720;const h=t/60|0,m=t%60,N={5:'five',10:'ten',15:'quarter',20:'twenty',25:'twenty-five'};return m===0?`${this.H[h]} o’clock`:m===30?`half past ${this.H[h]}`:m<30?`${N[m]} past ${this.H[h]}`:`${N[60-m]} to ${this.H[(h+1)%12]}`},
 make(l,i){let t,ask,why='';const h=R(12);
  if(l===0){t=h*60+(i>2?30:0);ask=`Set the clock to ${this.wd(t)}.`}
  else if(l===1){t=h*60+pick([15,30,45]);ask=i>2?`Set the clock to ${this.dg(t)}.`:`Set the clock to ${this.wd(t)}.`}
  else if(l===2){t=h*60+5*pick([1,2,4,5,7,8,10,11]);ask=i%2?`Set the clock to ${this.dg(t)}.`:`Set the clock to ${this.wd(t)}.`}
  else{const D=5*ri(7,26),dw=(D>=60?`${D/60|0} hour${D>=120?'s':''}`:'')+(D>60&&D%60?' ':'')+(D%60?`${D%60} minutes`:''),a=5*ri(12,140);
   if(i===0){const g=13+R(10),m=5*R(12);t=(g*60+m)%720;ask=`The timetable says ${g}:${String(m).padStart(2,'0')}. Show that on the clock.`;why=`Take away 12: ${g}:${String(m).padStart(2,'0')} is ${this.dg(t)}.`}
   else if(i%2){t=(a+D)%720;ask=`A film starts at ${this.dg(a)} and lasts ${dw}. Show when it ends.`;why=`${this.dg(a)} and ${dw} is ${this.dg(t)}.`}
   else{t=((a-D)%720+720)%720;ask=`Supper must be ready at ${this.dg(a)}. It takes ${dw} to cook. Show when to start.`;why=`${dw} before ${this.dg(a)} is ${this.dg(t)}.`}}
  let st;do st=60*R(12);while(st===t);return{l,t,st,step:l===0?(i>2?30:60):l===1?15:5,ask,why,lab:l===3?ask:this.wd(t)}},
 init:q=>({t:q.st}),
 draw(q,w){const a=w.t%60*6,b=w.t/2,hand=(d,len,wd,f)=>`<g transform="rotate(${d} 150 150)">${B(150-wd/2,150-len,wd,len+12,f,wd/2)}</g>`;
  return svg(C(150,154,142,SH)+C(150,150,142,'#6f4526')+C(150,150,128,'#fffaf0')+[...Array(60)].map((_,i)=>`<g transform="rotate(${i*6} 150 150)">${B(i%5?149:147.500,26,i%5?2:5,i%5?6:11,'#2a2b33',1)}</g>`).join('')+[...Array(12)].map((_,i)=>{const r=(i+1)*Math.PI/6;return T(150+Math.sin(r)*94,159-Math.cos(r)*94,i+1,27)}).join('')+hand(b,52,13,'#c5452f')+hand(a,78,8,'#2f6d8f')+C(150,150,10,'#2a2b33'),300,300,`id="face" role="img" aria-label="A clock showing ${this.wd(Math.round(w.t/5)*5)}" style="width:min(100%,330px);touch-action:none;cursor:pointer"`)
  +`<div class="row" style="justify-content:center">${stepper('Hour','hr',Math.floor(w.t/60)%12||12,'light-dark(#a83420,#ff9c84)')}${q.step<60?stepper('Minutes','mn',String(w.t%60).padStart(2,'0'),'light-dark(#1f5775,#8fd0ee)'):''}</div>`},
 hit:'#face',drag(q,w,e,start){const g=document.getElementById('face').getBoundingClientRect(),x=e.clientX-g.left-g.width/2,y=e.clientY-g.top-g.height/2;let a=Math.atan2(x,-y)*180/Math.PI;if(a<0)a+=360;const o=w.t;
  if(start){UI.hand=q.step===60||Math.hypot(x,y)<g.width*.24?'h':'m'}
  if(UI.hand==='h'){const m=w.t%60;w.t=((Math.round((a*2-m)/60)*60+m)%720+720)%720}else{const m=Math.round(a/6/q.step)*q.step%60,pm=w.t%60;let h=w.t-pm;if(pm>40&&m<20)h+=60;if(pm<20&&m>40)h-=60;w.t=((h+m)%720+720)%720}return o!==w.t},
 act(q,w,a,v){if(a==='hr')w.t=(w.t+60*v+720)%720;if(a==='mn')w.t=(w.t+q.step*v+720)%720},
 check(q,w){if(w.t===q.t)return{ok:1,msg:'Yes. '+(q.why||`That is ${this.wd(q.t)}, or ${this.dg(q.t)}.`)};return{msg:`Your clock says ${this.wd(w.t)}. ${q.l===3?'Try counting in hours first, then minutes.':w.t%60===q.t%60?'The minutes are right. Look at the short red hand.':'The long blue hand shows the minutes.'}`}},
 solve:q=>({t:q.t}),tell(q){return q.why||`This is ${this.wd(q.t)}. It can also be written ${this.dg(q.t)}.`}}
};
const MONEY={USD:{s:'$',c:[],b:[1,5,10,20,50,100],n:'Dollars ($)'},PHP:{s:'₱',c:[1,5,10,20],b:[50,100],n:'Pesos (₱)'},EUR:{s:'€',c:[1,2],b:[5,10,20,50,100],n:'Euros (€)'},GBP:{s:'£',c:[1,2],b:[5,10,20,50],n:'Pounds (£)'},INR:{s:'₹',c:[1,2,5,10,20],b:[50,100],n:'Rupees (₹)'}};
