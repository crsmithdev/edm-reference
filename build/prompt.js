// The Prompt tab: what goes into a prompt, the words that come out, and a sketch of it. It runs with app.js in one script.
// list holds the words as the user left them, or null while they follow the ingredients. past holds each state before an edit.
// mute, not and form are the instrumental switch, the words to leave out and the cues: null while they follow the first genre.
const W={list:null,past:[],why:{},seed:'',n:2,far:'far',random:false,locked:new Set,mute:null,not:null,form:null,text:''};
const lead=()=>S.blend.map(n=>byName.get(n)).find(x=>x.full);
const instrumental=()=>W.mute??/instrumental/i.test(lead()?.p||'');
const words=()=>W.list||arranged(unique(voiced(weave().filter(w=>!NOT.test(w.t)))));
const mark=()=>W.past.push({list:W.list,blend:[...S.blend],why:W.why,mute:W.mute,random:W.random});
function edit(f){const list=words();mark();W.list=f(list);drawPrompt()}

/* ---------- voice, and what to leave out ---------- */
const NOT=/^no /i,VOICE=/vocal|voice|\bsung\b|\bsing(ing|ers?|s)?\b|\brap(s|ped|pers?|ping)?\b|choir|lyric|chant|harmonies/i,isGenre=t=>byKey.has(key(t));
/** The words with a voice or without one, as the switch says. */
const voiced=list=>!instrumental()?list.filter(w=>!/^(mostly )?instrumental$/i.test(w.t)):[...list.filter(w=>isGenre(w.t)||!VOICE.test(w.t)),...(!list.length||list.some(w=>/instrumental/i.test(w.t))?[]:[{t:'instrumental',n:''}])];
/** The words with those of one more thing, without repeats. */
const bring=(list,n)=>unique([...list,...voiced(items(byName.get(n).p).filter(t=>!NOT.test(t)).map(t=>({t,n}))).filter(w=>w.n)]);
/** What the first genre does without, unless another ingredient brings that kind of sound. */
function leftOut(){
 if(W.not!=null)return W.not;
 const kind=t=>ORDERS.findIndex(f=>f(t)),brought=new Set(words().filter(w=>w.n&&w.n!=lead()?.n).map(w=>kind(w.t)));
 return [...(instrumental()?['vocals']:[]),...items(lead()?.p||'').filter(t=>NOT.test(t)).map(t=>t.replace(NOT,'')).filter(t=>kind(t)==ORDERS.length-1||!brought.has(kind(t)))].join(', ')}
/** The sections of the first genre as cues in brackets, with room for lines to sing when there is a voice. */
const cues=()=>W.form??(lead()?.full.structure||[]).map(([n,,w])=>`[${n}${instrumental()&&VOICE.test(w)?'':`: ${w.replace(/\.$/,'')}`}]`).join(instrumental()?'\n':'\n\n');

/* ---------- cleanup ---------- */
const WEAK=new Set(['a','an','and','the','with','of','in','on','to']);
const stems=t=>new Set(key(t).split(/[^\p{L}\p{N}#♯♭]+/u).filter(w=>w&&!WEAK.has(w)).map(w=>w.length>3?w.replace(/s$/,''):w));
/** The words without repeats: an item goes when another one says all of it, and so does a second tempo or key. The name of a genre goes only when it stands there twice. */
function unique(list){
 const sets=list.map(w=>stems(w.t)),kind=list.map(w=>pinned(w.t));
 return list.filter((w,i)=>!list.some((o,j)=>j!=i&&(kind[i]?kind[i]==kind[j]&&j<i:isGenre(w.t)?key(w.t)==key(o.t)&&j<i:[...sets[i]].every(s=>sets[j].has(s))&&(sets[i].size<sets[j].size||j<i))))}
// the order of a tidy prompt; the first test that holds gives an item its place
const ORDERS=[isGenre,t=>pinned(t),t=>/vocal|voice|sung|sing|\brap|choir|lyric|instrumental/i.test(t),t=>/drum|kick|snare|clap|\bhats?\b|hi-hat|beat|percussi|break(?!down)|cymbal|\btoms?\b|shaker|groove|four-on/i.test(t),t=>/bass|\bsub\b|808|303|reese/i.test(t),
 t=>/synth|\bpads?\b|lead|chord|\barp|piano|string|saw|pluck|stab|guitar|organ|melod|keys|brass|bell|riff/i.test(t),t=>/reverb|delay|echo|filter|distort|sidechain|compress|tape|vinyl|lo-fi|stereo|noise|riser|drop|build/i.test(t),()=>true];
const arranged=list=>list.map(w=>[ORDERS.findIndex(f=>f(w.t)),w]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
const sized=list=>list.map(w=>w.t).join(', ').length;
const cut=list=>{const kept=[...list];while(sized(kept)>MAX)kept.pop();return kept};

/* ---------- genres to mix ---------- */
/** `n` of the scored genres [score, genre, reason], drawn by chance: a higher score comes up more often. */
const draw=(from,n)=>from.map(a=>[Math.random()**(1/Math.max(.2,a[0])),a]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
// a genre with fewer than three sourced fields stays out, because its prompt is mostly a guess
const sound=x=>x.backed>2;
const steps=(o,x)=>o.bpm==x.bpm?'same tempo':`${o.bpm>x.bpm?'+':'−'}${Math.abs(o.bpm-x.bpm)} BPM`;
// how far a pick may be from the genre it goes with
const FAR={close:['Close','The same family'],mixed:['Mixed','Any family'],far:['Far','Other families, each one different']};
/** The genres that fit one, as [score, genre, reason]: its relations, then those that share patterns or, from other families, only the tempo. */
function related(x){
 const kit=new Set(x.full.techniques),near=ties(x).filter(a=>sound(a[1])&&fits(a[1],x.bpm)),seen=new Set(near.map(a=>a[1])),far=W.far=='far';
 const alike=genres.filter(o=>o!=x&&!seen.has(o)&&sound(o)&&(far?fits(o,x.bpm):Math.abs(o.bpm-x.bpm)<=8)).map(o=>[o.full.techniques.filter(i=>kit.has(i)).length,o]).filter(a=>far||a[0]>2).map(([n,o])=>[Math.min(3,n/2),o,n>2?`shares ${n} patterns or instruments`:`from ${o.g}`]);
 return [...near,...alike].filter(a=>W.far=='mixed'||(a[1].g==x.g)!=far)}
/** Up to `n` genres that fit `x` and are not in `has`. */
function company(x,has,n){
 const got=[];
 while(got.length<n){
  const there=[...has.map(n=>byName.get(n)),...got.map(a=>a[1])],[a]=draw(related(x).filter(([,o])=>!there.includes(o)&&(W.far!='far'||!there.some(t=>t.full&&t.g==o.g))),1);
  if(!a)break;
  got.push(a)}
 return got}
const anyOf=(has,n)=>draw(genres.filter(o=>sound(o)&&!has.includes(o.n)).map(o=>[1,o]),n).map(a=>a[1].n);
const reasons=(picks,x)=>Object.fromEntries(picks.map(([,o,why])=>[o.n,`${why}, ${steps(o,x)}`]));
const genresIn=list=>list.filter(n=>byName.get(n).full).length;
function mixFrom(name){
 const x=byName.get(byKey.get(key(name)));if(!x?.full)return;
 const kept=S.blend.filter(n=>W.locked.has(n)&&n!=x.n),picks=company(x,[x.n,...kept],W.n-genresIn(kept));
 mark();W.list=null;W.seed=x.n;W.random=false;S.blend=[x.n,...kept,...picks.map(a=>a[1].n)];
 W.why={...Object.fromEntries(kept.map(n=>[n,W.why[n]])),...reasons(picks,x)};S.hue={};blendChanged()}
function mixAny(){
 const kept=S.blend.filter(n=>W.locked.has(n));
 mark();W.list=null;W.why={};W.random=true;S.hue={};S.blend=[...kept,...anyOf(kept,W.n+1-genresIn(kept))];blendChanged()}
/** The genre that the others were picked to fit. */
const base=()=>S.blend.includes(W.seed)?W.seed:lead()?.n;
const byChance=n=>W.random||n==base();
/** Picks another genre in the place of one, in the way that the last mix used. */
function replace(n){
 const has=S.blend,x=byName.get(base()),picks=byChance(n)?[]:company(x,has.filter(b=>b!=n),1).filter(a=>a[1].n!=n),to=byChance(n)?anyOf(has,1)[0]:picks[0]?.[1].n;
 if(!to)return;
 mark();if(n==base()){W.seed=to;W.why={}}
 W.why={...W.why,...reasons(picks,x)};delete S.hue[n];S.blend=has.map(b=>b==n?to:b);W.list&&=bring(W.list.filter(w=>w.n!=n),to);blendChanged()}

/* ---------- the tab ---------- */
let bench=null;
/** One ingredient, with its buttons. */
function part(n,i){
 const x=byName.get(n),held=W.locked.has(n),name=esc(n),ib=(data,icon,label,off)=>`<button class="ib" ${data} aria-label="${label}: ${name}" title="${label}" ${off?'disabled':''}>${icon}</button>`;
 return `<li class="${colour(n)==x.l?'':'other'}" style="--c:${colour(n)}"><span>${link(n)}${W.why[n]?`<small>${esc(W.why[n])}</small>`:''}</span>${x.full?ib(`data-again="${name}"`,ICON.again,byChance(n)?'Pick another at random':`Pick another that fits ${esc(base())}`,held):'<i></i>'}${ib(`data-lock="${name}" aria-pressed="${held}"`,held?ICON.lock:ICON.unlock,held?'Unlock':'Lock, so that a new mix keeps it')}${ib(`data-move="${i},-1"`,ICON.up,'Move up',!i)}${ib(`data-move="${i},1"`,ICON.lower,'Move down',i==S.blend.length-1)}${ib(`data-toggle="${name}"`,ICON.x,'Remove',held)}</li>`}
/** Draws the tab when it is open, and always its count and the sketch behind it. */
function drawPrompt(){
 const was=bench;bench=benchSketch();if(bench){if(was)hush(was,bench);sketches[bench.id]=bench}
 $('#own small').textContent=S.blend.length||'';
 if(S.screen!='prompt')return;
 const list=words(),size=sized(list),two=S.blend.filter(n=>byName.get(n).full),twice=list.length-unique(list).length,tint=w=>w.n&&S.blend.includes(w.n)?colour(w.n):'var(--mute)';
 $('#screen').innerHTML=`<div class="mixer"><section><h2>Mix</h2>
 <div class="seed"><label>Start with<input list="names" id="seed" value="${esc(W.seed||two[0]||'')}" placeholder="A genre"></label><label>Add<select id="many">${[1,2,3,4].map(n=>`<option ${n==W.n?'selected':''}>${n}</option>`).join('')}</select></label><label>Distance<select id="far">${Object.entries(FAR).map(([v,[l,say]])=>`<option value="${v}" title="${say}" ${v==W.far?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="acts"><button class="btn main" data-mix>Mix in genres that fit</button><button class="btn" data-any>All random</button></div>
 <ol class="parts">${S.blend.map(part).join('')}</ol>
 <label class="addg">${ICON.add}<input list="things" id="addany" placeholder="Add a genre, sound or pattern" aria-label="Add to the prompt"></label>
 ${S.blend.length?`<p class="flow"><button class="link" data-clear>Clear</button>${two.length>1?`<a class="link" href="${compareAt(two.slice(0,3))}">Compare</a>`:''}</p>`:''}</section>
 <section><h2>Prompt <small class="${size>MAX?'over':''}">${size.toLocaleString('en')} of 1,000</small></h2>
 <ul class="words">${list.map((w,i)=>`<li draggable="true" tabindex="0" data-word="${i}" style="--c:${tint(w)}" title="${esc(w.n||'Your text')}. Drag, or press the left and right arrows, to move it">${esc(w.t)}<button data-cut="${i}" aria-label="Remove ${esc(w.t)}">${ICON.x}</button></li>`).join('')||'<li class="none">Empty</li>'}</ul>
 <div class="acts"><button class="btn main" data-copy="words" ${list.length?'':'disabled'}>Copy</button><button class="btn" data-tidy="unique" ${twice?'':'disabled'} title="Removes an item when another one says all of it, and a second tempo or key">Remove repeats${twice?` (${twice})`:''}</button><button class="btn" data-tidy="arranged" ${arranged(list).some((w,i)=>w!=list[i])?'':'disabled'} title="Genre, tempo and key, voice, drums, bass, synths, effects, then the rest">Arrange</button>${size>MAX?'<button class="btn" data-tidy="cut" title="Removes items from the end">Cut to 1,000</button>':''}<button class="btn" data-undo ${W.past.length?'':'disabled'}>Undo</button></div>
 <label class="chip sung"><input type="checkbox" id="mute" ${instrumental()?'checked':''}>Instrumental</label>
 <div class="extra"><label for="not">Leave out</label><input id="not" value="${esc(leftOut())}" placeholder="Nothing"><button class="btn sm" data-copy="not">Copy</button><button class="btn sm" data-auto="not" title="From the first genre and the instrumental switch">Fill again</button></div>
 <div class="extra"><label for="form">${instrumental()?'Structure':'Structure and lyrics'}</label><textarea id="form" rows="${instrumental()?7:12}">${esc(cues())}</textarea><button class="btn sm" data-copy="form">Copy</button><button class="btn sm" data-auto="form" title="From the arrangement of the first genre, which is a template">Fill again</button></div>
 <details ${W.text?'open':''}><summary>Clean up your own prompt</summary><textarea id="own-text" rows="4" aria-label="Your prompt" placeholder="Paste words with commas between them">${esc(W.text)}</textarea><button class="btn" data-take>Use this text</button></details></section>
 <section class="wide">${bench?`${sketchView(bench,Object.fromEntries(LAYERS.map(([tab])=>[tab,bench.picks[tab]?[[techs.get(bench.picks[tab].base),true]]:[]])),'Sketch')}<h3>${bench.bpm} BPM, ${keyName(bench.pc,bench.minor)}</h3>${numbers(bench.bpm,bench.pc)}`:''}</section></div>`}
async function copy(b){
 const text={words:()=>words().map(w=>w.t).join(', '),not:leftOut,form:cues}[b.dataset.copy]();
 try{await navigator.clipboard.writeText(text)}
 catch{const a=document.body.appendChild(Object.assign(document.createElement('textarea'),{value:text}));a.select();document.execCommand('copy');a.remove()}
 b.textContent='Copied';setTimeout(()=>b.isConnected&&(b.textContent='Copy'),1400)}
/** Moves the word at `from` to `to` and keeps the focus on it. */
function shift(from,to){
 if(to<0||to>=words().length||from==to)return;
 edit(list=>{const l=[...list];l.splice(to,0,...l.splice(from,1));return l});$(`[data-word="${to}"]`).focus()}
/** What a button of this tab does. True when the button was one of them. */
function promptClick(d,b){
 if('mix' in d)mixFrom($('#seed').value);else if('any' in d)mixAny();else if(d.again)replace(d.again);
 else if(d.lock){W.locked.has(d.lock)?W.locked.delete(d.lock):W.locked.add(d.lock);drawPrompt()}
 else if(d.auto){W[d.auto]=null;drawPrompt()}
 else if(d.cut)edit(list=>list.filter((w,i)=>i!=d.cut));
 else if(d.tidy)edit({unique,arranged,cut}[d.tidy]);
 else if('undo' in d){const was=W.past.pop();({list:W.list,why:W.why,mute:W.mute,random:W.random,blend:S.blend}=was);blendChanged()}
 else if('take' in d){W.text=$('#own-text').value;if(items(W.text).length)edit(()=>items(W.text).map(t=>({t,n:''})))}
 else if('copy' in d)copy(b);else return false;
 return true}
let held=null;
document.addEventListener('dragstart',e=>{const w=e.target.closest?.('[data-word]');if(w){held=+w.dataset.word;e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{if(held!=null&&e.target.closest?.('[data-word]'))e.preventDefault()});
document.addEventListener('drop',e=>{const w=e.target.closest?.('[data-word]');if(held!=null&&w){e.preventDefault();shift(held,+w.dataset.word)}held=null});
