// The Prompt tab: what goes into a prompt, the words that come out, and a sketch of it. It runs with app.js in one script.
// list holds the words as the user left them, or null while they follow the ingredients. past holds each state before an edit.
const W={list:null,past:[],why:{},seed:'',n:2,text:''};
const words=()=>W.list||weave();
const mark=()=>W.past.push({list:W.list,blend:[...S.blend],why:W.why});
function edit(f){const list=words();mark();W.list=f(list);drawPrompt()}

/* ---------- cleanup ---------- */
const WEAK=new Set(['a','an','and','the','with','of','in','on','to']);
const stems=t=>new Set(key(t).split(/[^\p{L}\p{N}#♯♭]+/u).filter(w=>w&&!WEAK.has(w)).map(w=>w.length>3?w.replace(/s$/,''):w));
/** The words without repeats: an item goes when another one says all of it, and so does a second tempo or key. */
function unique(list){
 const sets=list.map(w=>stems(w.t)),kind=list.map(w=>pinned(w.t));
 return list.filter((w,i)=>!list.some((o,j)=>j!=i&&(kind[i]?kind[i]==kind[j]&&j<i:[...sets[i]].every(s=>sets[j].has(s))&&(sets[i].size<sets[j].size||j<i))))}
// the order of a tidy prompt; the first test that holds gives an item its place
const ORDERS=[t=>byKey.has(key(t)),t=>pinned(t),t=>/vocal|voice|sung|sing|\brap|choir|lyric|instrumental/i.test(t),t=>/drum|kick|snare|clap|\bhats?\b|hi-hat|beat|percussi|break(?!down)|cymbal|\btoms?\b|shaker|groove|four-on/i.test(t),t=>/bass|\bsub\b|808|303|reese/i.test(t),
 t=>/synth|\bpads?\b|lead|chord|\barp|piano|string|saw|pluck|stab|guitar|organ|melod|keys|brass|bell|riff/i.test(t),t=>/reverb|delay|echo|filter|distort|sidechain|compress|tape|vinyl|lo-fi|stereo|noise|riser|drop|build/i.test(t),()=>true];
const arranged=list=>list.map(w=>[ORDERS.findIndex(f=>f(w.t)),w]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
const sized=list=>list.map(w=>w.t).join(', ').length;
const cut=list=>{const kept=[...list];while(sized(kept)>MAX)kept.pop();return kept};

/* ---------- genres to mix ---------- */
/** `n` of the scored genres [score, genre, reason], drawn by chance: a higher score comes up more often. */
const draw=(from,n)=>from.map(a=>[Math.random()**(1/Math.max(.2,a[0])),a]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
// a genre with fewer than three sourced fields stays out, because its prompt is mostly a guess
const sound=x=>x.backed>2;
function mixFrom(name){
 const x=byName.get(byKey.get(key(name)));if(!x?.full)return;
 const kit=new Set(x.full.techniques),near=ties(x).filter(a=>sound(a[1])&&fits(a[1],x.bpm)),seen=new Set(near.map(a=>a[1]));
 const alike=genres.filter(o=>o!=x&&!seen.has(o)&&sound(o)&&Math.abs(o.bpm-x.bpm)<=8).map(o=>[o.full.techniques.filter(i=>kit.has(i)).length,o]).filter(a=>a[0]>2).map(([n,o])=>[Math.min(3,n/2),o,`shares ${n} patterns or instruments`]);
 const picks=draw([...near,...alike],W.n);
 mark();W.list=null;W.seed=x.n;S.blend=[x.n,...picks.map(a=>a[1].n)];
 W.why=Object.fromEntries(picks.map(([,o,why])=>[o.n,`${why}, ${o.bpm==x.bpm?'same tempo':`${o.bpm>x.bpm?'+':'−'}${Math.abs(o.bpm-x.bpm)} BPM`}`]));S.hue={};blendChanged()}
function mixAny(){mark();W.list=null;W.why={};S.hue={};S.blend=draw(genres.filter(sound).map(o=>[1,o]),W.n+1).map(a=>a[1].n);blendChanged()}

/* ---------- the tab ---------- */
let bench=null;
/** Draws the tab when it is open, and always its count and the sketch behind it. */
function drawPrompt(){
 bench=benchSketch();if(bench)sketches[bench.id]=bench;
 $('#own small').textContent=S.blend.length||'';
 if(S.screen!='prompt')return;
 const list=words(),size=sized(list),two=S.blend.filter(n=>byName.get(n).full),twice=list.length-unique(list).length,tint=w=>w.n&&S.blend.includes(w.n)?colour(w.n):'var(--mute)';
 $('#screen').innerHTML=`<div class="mixer"><section><h2>Mix</h2>
 <div class="seed"><label>Start with<input list="names" id="seed" value="${esc(W.seed||two[0]||'')}" placeholder="A genre"></label><label>Add<select id="many">${[1,2,3,4].map(n=>`<option ${n==W.n?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="acts"><button class="btn main" data-mix>Mix in genres that fit</button><button class="btn" data-any>All random</button></div>
 <ol class="parts">${S.blend.map((n,i)=>`<li style="--c:${colour(n)}"><span><button class="link" data-open="${esc(n)}">${esc(n)}</button>${W.why[n]?`<small>${esc(W.why[n])}</small>`:''}</span><button class="ib" data-move="${i},-1" aria-label="Move ${esc(n)} earlier" ${i?'':'disabled'}>${ICON.left}</button><button class="ib" data-move="${i},1" aria-label="Move ${esc(n)} later" ${i<S.blend.length-1?'':'disabled'}>${ICON.right}</button><button class="ib" data-toggle="${esc(n)}" aria-label="Remove ${esc(n)}">${ICON.x}</button></li>`).join('')}</ol>
 <label class="addg">${ICON.add}<input list="things" id="addany" placeholder="Add a genre, sound or pattern" aria-label="Add to the prompt"></label>
 ${S.blend.length?`<p class="flow"><button class="link" data-clear>Clear</button>${two.length>1?`<a class="link" href="${compareAt(two.slice(0,3))}">Compare</a>`:''}</p>`:''}</section>
 <section><h2>Prompt <small class="${size>MAX?'over':''}">${size.toLocaleString('en')} of 1,000</small></h2>
 <ul class="words">${list.map((w,i)=>`<li draggable="true" tabindex="0" data-word="${i}" style="--c:${tint(w)}" title="${esc(w.n||'Your text')}. Drag, or press the left and right arrows, to move it">${esc(w.t)}<button data-cut="${i}" aria-label="Remove ${esc(w.t)}">${ICON.x}</button></li>`).join('')||'<li class="none">Empty</li>'}</ul>
 <div class="acts"><button class="btn main" data-copy ${list.length?'':'disabled'}>Copy</button><button class="btn" data-tidy="unique" ${twice?'':'disabled'} title="Removes an item when another one says all of it, and a second tempo or key">Remove repeats${twice?` (${twice})`:''}</button><button class="btn" data-tidy="arranged" title="Genre, tempo and key, voice, drums, bass, synths, effects, then the rest">Arrange</button>${size>MAX?'<button class="btn" data-tidy="cut" title="Removes items from the end">Cut to 1,000</button>':''}<button class="btn" data-undo ${W.past.length?'':'disabled'}>Undo</button></div>
 <details ${W.text?'open':''}><summary>Clean up your own prompt</summary><textarea id="own-text" rows="4" aria-label="Your prompt" placeholder="Paste words with commas between them">${esc(W.text)}</textarea><button class="btn" data-take>Use this text</button></details></section>
 <section class="wide">${bench?`${sketchView(bench,Object.fromEntries(LAYERS.map(([tab])=>[tab,bench.picks[tab]?[[techs.get(bench.picks[tab].base),true]]:[]])),'Sketch')}<h3>${bench.bpm} BPM, ${keyName(bench.pc,bench.minor)}</h3>${numbers(bench.bpm,bench.pc)}`:''}</section></div>`}
async function copy(b){
 const text=words().map(w=>w.t).join(', ');
 try{await navigator.clipboard.writeText(text)}
 catch{const a=document.body.appendChild(Object.assign(document.createElement('textarea'),{value:text}));a.select();document.execCommand('copy');a.remove()}
 b.textContent='Copied';setTimeout(()=>b.isConnected&&(b.textContent='Copy'),1400)}
/** Moves the word at `from` to `to` and keeps the focus on it. */
function shift(from,to){
 if(to<0||to>=words().length||from==to)return;
 edit(list=>{const l=[...list];l.splice(to,0,...l.splice(from,1));return l});$(`[data-word="${to}"]`).focus()}
/** What a button of this tab does. True when the button was one of them. */
function promptClick(d,b){
 if('mix' in d)mixFrom($('#seed').value);else if('any' in d)mixAny();
 else if(d.cut)edit(list=>list.filter((w,i)=>i!=d.cut));
 else if(d.tidy)edit({unique,arranged,cut}[d.tidy]);
 else if('undo' in d){const was=W.past.pop();W.list=was.list;W.why=was.why;S.blend=was.blend;blendChanged()}
 else if('take' in d){W.text=$('#own-text').value;if(items(W.text).length)edit(()=>items(W.text).map(t=>({t,n:''})))}
 else if('copy' in d)copy(b);else return false;
 return true}
let held=null;
document.addEventListener('dragstart',e=>{const w=e.target.closest?.('[data-word]');if(w){held=+w.dataset.word;e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{if(held!=null&&e.target.closest?.('[data-word]'))e.preventDefault()});
document.addEventListener('drop',e=>{const w=e.target.closest?.('[data-word]');if(held!=null&&w){e.preventDefault();shift(held,+w.dataset.word)}held=null});
