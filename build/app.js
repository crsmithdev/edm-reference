const MAX=1000,HUES=['#ffbf1f','#63c9ff','#ff86b3','#7ddc8f','#c4a5ff','#ff9466'];
const TABS=[['genres','Genres'],['structures','Structures'],['basslines','Basslines'],['drums','Drums'],['sounds','Sounds']];
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const key=s=>s.trim().toLowerCase(),items=p=>p.split(',').map(s=>s.trim()).filter(Boolean);
const clips=new Map(D.clips.map(c=>[c.id,c])),techs=new Map(D.techniques.map(t=>[t.id,t]));
// every thing that has a list row and can join the blend, by name
const all=[
 ...D.entries.map(e=>({n:e.name,tab:'genres',p:e.prompt,f:e.family,full:e,
   hay:[e.name,...e.synonyms,e.family,e.prompt,...e.from,...e.to,...['definition','origin','tempo','groove','palette'].flatMap(k=>e[k].map(x=>x[0])),...e.references.map(r=>r.artist+' '+r.title),...e.techniques.map(i=>techs.get(i).name)]})),
 ...D.techniques.map(t=>({n:t.name,tab:t.tab,p:t.words,f:'',tech:t,
   hay:[t.name,t.summary,t.words,...t.facts.map(x=>x[0]),...t.recipe.flat(),...D.entries.filter(e=>e.techniques.includes(t.id)).map(e=>e.name)]})),
 ...D.wheel.map(w=>({n:w.n,tab:'genres',p:w.p,f:w.f,u:w.u,hay:[w.n,w.p,w.f,D.soundNotes[w.n]||'',...Object.values(D.mock.notes[w.n]||{})]}))];
for(const x of all)x.hay=x.hay.join(' ').toLowerCase();
const byName=new Map(all.map(x=>[x.n,x])),fullByKey=new Map(D.entries.flatMap(e=>[e.name,...e.synonyms].map(n=>[key(n),e.name])));
let blend=['Warehouse Acid','303 acid line'],hue={},cur=D.entries[0].name,tab='genres',shown=new Set();

// the blend rule: one item from each in turn, skip repeats
function interleave(lists){
 const out=[],seen=new Set();
 for(let i=0;i<Math.max(0,...lists.map(l=>l.v.length));i++)for(const l of lists){
  const t=l.v[i];if(!t||seen.has(key(t)))continue;seen.add(key(t));out.push({t,n:l.n})}
 return out}
// only the first tempo and the first key stay, so the blend does not ask for two
const TEMPO=/\bbpm\b/i,KEY=/^[A-G](#|♯|b|♭| sharp| flat)? (major|minor)$/i;
function oneTempoAndKey(lists){
 const taken=new Set();
 return lists.map(l=>({n:l.n,v:l.v.filter(t=>{const kind=TEMPO.test(t)?'tempo':KEY.test(t)?'key':'';if(!kind)return true;if(taken.has(kind))return false;taken.add(kind);return true})}))}
function colour(n){if(!hue[n]){const used=blend.map(b=>hue[b]);hue[n]=HUES.find(h=>!used.includes(h))||HUES[blend.indexOf(n)%HUES.length]}return hue[n]}

const root=document.documentElement,themeLabel=()=>$('#theme').textContent=root.dataset.theme=='dark'?'Light mode':'Dark mode';
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{try{if(localStorage.theme)return}catch{}root.dataset.theme=e.matches?'dark':'light';themeLabel()});
function drawBlend(){
 blend.forEach(colour);
 const out=interleave(oneTempoAndKey(blend.map(n=>({n,v:items(byName.get(n).p)})))),text=out.map(o=>o.t).join(', ');
 const now=new Set(out.map(o=>key(o.t)));
 $('#blend').innerHTML=`<div class="strands">${blend.map((n,i)=>`<span class="strand" style="--c:${hue[n]}"><button class="name" data-open="${esc(n)}">${esc(n)}</button><button data-move="${i},-1" aria-label="Move ${esc(n)} earlier" ${i?'':'disabled'}>◂</button><button data-move="${i},1" aria-label="Move ${esc(n)} later" ${i<blend.length-1?'':'disabled'}>▸</button><button data-toggle="${esc(n)}" aria-label="Remove ${esc(n)}">✕</button></span>`).join('')}</div>`+
 (out.length?`<p class="weave">${out.map(o=>`<mark class="${shown.has(key(o.t))?'':'new'}" style="--c:${hue[o.n]}">${esc(o.t)}</mark>`).join(', ')}</p>`:`<p class="weave empty">Add genres or techniques from the list and their words interleave here, one item from each in turn.</p>`)+
 `<div class="actions"><button class="solid" id="copy" ${out.length?'':'disabled'}>Copy prompt</button><span class="${text.length>MAX?'over':''}">${text.length} of 1,000 characters${text.length>MAX?'. Remove one to fit Suno’s limit.':''}</span>${blend.length?'<button class="plain" id="clear">Clear all</button>':''}<button class="plain" id="theme"></button></div>`;themeLabel();
 shown=now;
 if(out.length)$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(text);b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('.weave'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected. Press Ctrl+C'}setTimeout(()=>b.isConnected&&(b.textContent='Copy prompt'),1800)};
 if(blend.length)$('#clear').onclick=()=>{blend=[];hue={};refresh()}}
const link=(n,label=n)=>`<button class="plain" data-open="${esc(n)}">${esc(label)}</button>`;
// a genre name opens its full entry when there is one, and the prompts that name it otherwise
const genre=t=>{const n=fullByKey.get(key(t));return n?link(n,t):`<button class="plain" data-tag="${esc(t)}">${esc(t)}</button>`};
const list=a=>a.map(genre).join(', ');
const out=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;

function drawList(){
 const q=key($('#q').value),f=$('#fam').value,words=q.split(/\s+/).filter(Boolean);
 const found=all.filter(x=>(!f||x.f==f)&&words.every(w=>x.hay.includes(w)));
 const hits=words.length?found:found.filter(x=>x.tab==tab);
 const rank=x=>(key(x.n).includes(q)?4:0)+(x.full||x.tech?2:0)+(key(x.p).includes(q)?1:0);
 if(q)hits.sort((a,b)=>rank(b)-rank(a));
 $('#tabs').innerHTML=TABS.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${!words.length&&id==tab}">${label}${words.length?` ${found.filter(x=>x.tab==id).length}`:''}</button>`).join('');
 $('#famline').hidden=!words.length&&tab!='genres';
 $('#count').textContent=words.length?`${hits.length} matches in all sections`:tab=='genres'?`${hits.length} genres`:`${hits.length} ${hits.length==1?'technique':'techniques'}`;
 const row=x=>{const on=blend.includes(x.n);return `<li class="row ${on?'on':''} ${x.n==cur?'at':''}" ${on?`style="--c:${hue[x.n]}"`:''}><button class="open" data-open="${esc(x.n)}"><b>${esc(x.n)}</b><small>${esc(x.p)}</small>${x.full?'<small>Full entry</small>':''}</button><button class="add" data-toggle="${esc(x.n)}" aria-label="${on?'Remove':'Add'} ${esc(x.n)}">${on?'Remove':'Add'}</button></li>`};
 const groups=words.length?TABS.map(([id,label])=>[label,hits.filter(x=>x.tab==id)]).filter(g=>g[1].length):[['',hits]];
 $('#rows').innerHTML=groups.map(([label,rows])=>(label?`<li class="group">${label}</li>`:'')+rows.map(row).join('')).join('')||'<li class="none">Nothing matches. Try one word, or set Family to Any.</li>'}

const back='<button class="back" data-back>Back to the list</button>';
const blendButton=n=>`<button class="solid" data-toggle="${esc(n)}" data-blend>${blend.includes(n)?'Remove from blend':'Add to blend'}</button>`;

function clipBlock(c){
 return `<p><b>${esc(c.title)}</b> by ${esc(c.artist)}${c.year?`, ${c.year}`:''}</p><audio controls preload="none" src="clips/${esc(c.file)}"></audio>
 <p class="src">${out(c.licenseUrl,c.license)}. Source: ${out(c.source,c.itemTitle)}. ${c.licenseNote?esc(c.licenseNote)+' ':''}${esc(c.evidence)} ${c.tempoEstimate?`A script estimated ${c.tempoEstimate} BPM. `:''}Nobody has checked this clip by ear.</p>`}

function fullView(e){
 const ids=[];
 const cite=ss=>`<cite>${ss.map(s=>{if(!ids.includes(s))ids.push(s);return `<a href="${esc(D.sources[s].url)}" target="_blank" rel="noopener" title="${esc(D.sources[s].title)}">[${ids.indexOf(s)+1}]</a>`}).join('')}</cite>`;
 const facts=(a,bare='')=>a.map(([t,s])=>`<p>${esc(t)}${s.length?cite(s):bare}</p>`).join(''),template=' <span class="src">Producer template, not sourced.</span>';
 const onWheel=D.wheel.filter(w=>items(w.p).some(t=>fullByKey.get(key(t))==e.name));
 const body=`<h1>${esc(e.name)}</h1>
 <p class="kind">${esc(e.family)}. Full entry${byName.has(`${e.name} (Suno wheel)`)?'':', not on Suno’s wheel'}.${e.synonyms.length?` Also written ${e.synonyms.map(esc).join(', ')}.`:''}</p>
 <p class="prompt">${esc(e.prompt)} <span class="tag">${e.tested?'Tested':'Untested'} prompt</span></p>
 <div class="act">${blendButton(e.name)}</div>
 <h2>Definition</h2>${facts(e.definition)}
 <h2>Origin</h2>${facts(e.origin)}
 <h2>Lineage</h2><div class="line"><div class="links"><span>Came from</span>${e.from.length?list(e.from):"<em>None listed in the source</em>"}</div><div class="me">${esc(e.name)}</div><div class="links"><span>Led to, or includes</span>${e.to.length?list(e.to):"<em>None listed in the source</em>"}</div></div><p class="src">Source${cite(e.lineageCite)}</p>
 <h2>Tempo range</h2>${facts(e.tempo)}
 <h2>Groove</h2>${facts(e.groove,template)}
 <h2>Sound palette</h2>${facts(e.palette,template)}
 <h2>Structure by bars</h2><p class="src">${esc(e.structureNote)}</p><table><tr><th>Section</th><th>Bars</th><th>What happens</th></tr>${e.structure.map(([n,b,w])=>`<tr><td>${esc(n)}</td><td>${b}</td><td>${esc(w)}</td></tr>`).join('')}</table>
 <h2>Techniques</h2><ul class="plainlist">${e.techniques.map(i=>{const t=techs.get(i);return `<li>${link(t.name)}: ${esc(t.summary)}</li>`}).join('')}</ul>
 <h2>Hear it</h2>${e.clip?clipBlock(clips.get(e.clip)):''}${e.clipNote?`<p class="src">${esc(e.clipNote)}</p>`:''}
 <h2>Reference tracks</h2><p class="src">Copyrighted records, linked and not copied. No source gives a timestamp, so each link opens at the start.</p><ul class="plainlist">${e.references.map(r=>`<li>${out(r.url,`${r.artist}: ${r.title}`)}${r.year?`, ${r.year}`:''}${r.origin?' <span class="tag">Landmark</span>':''}<br>${esc(r.why)}${cite(r.cite)}</li>`).join('')}</ul>${e.refNote?`<p class="src">${esc(e.refNote)}</p>`:''}`+
 (onWheel.length?`<h2>Wheel prompts that name it</h2><p class="near">${onWheel.map(w=>link(w.n)).join('')}</p>`:'');
 return body+`<h2>Sources</h2><ol>${ids.map(s=>`<li>${out(D.sources[s].url,D.sources[s].title)}</li>`).join('')}</ol>`}

// the values of the voices fill the recipe, so the text and the player cannot differ
const fill=(t,s)=>s.replace(/\{(\w+)(?:\.(\w+))?\}/g,(m,a,b)=>b?t.voices[a][b]:a=='accent'?ACCENT:t[a]);
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],pitchName=p=>NOTE[p%12]+(Math.floor(p/12)-1);

/** A grid for one part: drums as one lane, synths as a lane per pitch. Accents are solid, and a bar that runs into the next one is a slide. */
function rollView(name,notes,steps){
 const drum=DRUMS[name],pitches=drum?[notes[0][2]]:[...new Set(notes.map(n=>n[2]))].sort((a,b)=>b-a);
 const left=44,w=Math.max(7,Math.min(34,Math.round(780/steps))),h=drum?20:16,W=left+steps*w,H=pitches.length*h;
 let s=`<svg width="${W}" height="${H}" role="img" aria-label="${esc(name)}: ${notes.length} notes">`;
 for(let i=0;i<=steps;i+=steps>64?16:4)s+=`<line x1="${left+i*w}" x2="${left+i*w}" y1="0" y2="${H}" stroke="currentColor" opacity="${i%16?.12:.35}"/>`;
 pitches.forEach((p,i)=>{s+=`<text x="4" y="${i*h+h/2+4}">${drum?esc(name):pitchName(p)}</text><line x1="0" x2="${W}" y1="${(i+1)*h}" y2="${(i+1)*h}" stroke="currentColor" opacity=".12"/>`});
 for(const [start,dur,p,vel] of notes)s+=`<rect x="${left+start*w+1}" y="${(drum?0:pitches.indexOf(p))*h+2}" width="${Math.max(dur*w-2,2)}" height="${h-4}" rx="2" fill="currentColor" opacity="${(.25+.75*(vel/127)**2).toFixed(2)}"><title>${drum?esc(name):pitchName(p)}, step ${start+1}, velocity ${vel}</title></rect>`;
 return `<div class="part"><div class="roll" data-steps="${steps}" data-left="${left}" data-w="${w}">${s}<line class="head" y1="0" y2="${H}" stroke="currentColor" stroke-width="2" visibility="hidden"/></svg></div></div>`}

function techView(t){
 const ids=[];
 const cite=s=>{if(!s)return '';if(!ids.includes(s))ids.push(s);return `<cite><a href="${esc(D.sources[s].url)}" target="_blank" rel="noopener" title="${esc(D.sources[s].title)}">[${ids.indexOf(s)+1}]</a></cite>`};
 const genres=D.entries.filter(e=>e.techniques.includes(t.id));
 const names=Object.keys(t.parts);
 // with sections the page shows each part's own loop, and the table shows where it plays
 const partSteps=n=>t.sections?Math.ceil(Math.max(...t.parts[n].map(x=>x[0]+x[1]))/16)*16:t.bars*16;
 const arrangement=t.sections?`<div class="arr"><table><tr><th>Section</th><th>Bars</th>${names.map(n=>`<th>${esc(n)}</th>`).join('')}<th></th></tr>${(()=>{let at=0;return t.sections.map(([s,len,on])=>{const from=at;at+=len;return `<tr data-from="${from}" data-to="${at}"><td>${esc(s)}</td><td>${from+1} to ${at}</td>${names.map(n=>`<td class="${on.includes(n)?'on':''}">${on.includes(n)?'●':''}</td>`).join('')}<td><button class="plain" data-play="${t.id}" data-from="${from}">Play from here</button></td></tr>`}).join('')})()}</table></div>`:'';
 const body=`<h1>${esc(t.name)}</h1>
 <p class="kind">${TABS.find(x=>x[0]==t.tab)[1].replace(/s$/,'')}. ${esc(t.summary)}</p>
 <p class="prompt">${esc(t.words)} <span class="tag">${t.tested?'Tested':'Untested'} prompt words</span></p>
 <div class="act">${blendButton(t.name)}</div>
 <h2>Pattern</h2><p class="src">${t.bpm} BPM, ${notesOf(t).bars} ${notesOf(t).bars==1?'bar':'bars'}. Darker notes are louder.</p>
 <div class="transport"><button class="solid" data-play="${t.id}" data-from="0">Play</button><button class="outline" data-stop>Stop</button><button class="outline" data-midi="${t.id}">Download MIDI</button></div>
 ${arrangement}${names.map(n=>(t.sections?`<p class="src">${esc(n)}, one loop</p>`:'')+rollView(n,t.parts[n],partSteps(n))).join('')}
 <h2>Recipe</h2><dl class="notes">${t.recipe.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${esc(fill(t,v))}</dd>`).join('')}</dl>
 <h2>Facts</h2><ul class="plainlist">${t.facts.map(([x,s])=>`<li>${esc(x)}${cite(s)}</li>`).join('')}</ul>
 <h2>Similar techniques</h2><ul class="plainlist">${t.similar.map(([id,why])=>`<li>${link(D.techniques.find(x=>x.id==id).name)} <span class="src">${esc(why)}</span></li>`).join('')}</ul>
 <h2>Used in</h2><p class="near">${genres.map(e=>link(e.name)).join('')}</p>
 <h2>Hear it in a record</h2><p class="src">A clip of a genre that uses this technique. No timestamp is marked, because nobody has listened for the technique yet.</p>${[...new Set(genres.map(e=>e.clip).filter(Boolean))].slice(0,3).map(id=>clipBlock(clips.get(id))).join('')}`;
 return body+(ids.length?`<h2>Sources</h2><ol>${ids.map(s=>`<li>${out(D.sources[s].url,D.sources[s].title)}</li>`).join('')}</ol>`:'')}

const STAT={real:'Real genre',coin:'Suno coinage',unsure:'Unverified'};
const alias=new Map(Object.entries(D.mock.genres).flatMap(([k,g])=>[k,...g.also].map(a=>[key(a),k])));
// lineage of a real genre that a wheel prompt names, summarised from Wikipedia
const lineage=k=>{const g=D.mock.genres[k],side=a=>a.length?list(a):'<em>None listed in the source</em>';
 return `<p>${esc(g.def)}</p><p class="kind">${esc(g.when)}</p><div class="line"><div class="links"><span>Came from</span>${side(g.from)}</div><div class="me">${esc(k)}</div><div class="links"><span>Led to, or includes</span>${side(g.to)}</div></div><p class="src">Source: ${out(`https://en.wikipedia.org/wiki/${encodeURIComponent(g.page.replace(/ /g,'_'))}`,'Wikipedia')}</p>`};
/** The written notes of a wheel genre: the mock's, or for a coinage a short reading of its prompt. */
function wheelNotes(n){
 const m=D.mock.notes[n],s=D.soundNotes[n];
 const status=m?`<p><strong>${STAT[m.status]}.</strong> ${esc(m.why)}</p>`:s?`<p><strong>${STAT.coin}.</strong> No source in the genre inventory uses this name.</p>`:'';
 if(!m&&!s)return '';
 return status+`<h2>How it sounds</h2><p class="src">Claude’s reading of the prompt, not a sourced fact</p>`+(m?`<dl class="notes">${[['Overall','sound'],['Tempo','bpm'],['Groove','groove'],['Sounds','kit'],['Mood','mood'],['Try it with','with']].map(([l,k])=>`<dt>${l}</dt><dd>${esc(m[k])}</dd>`).join('')}</dl>`:`<p>${esc(s)}</p>`)}
function wheelView(x){
 const mine=new Set(items(x.p).map(key)),near=all.filter(o=>o.u&&o!=x).map(o=>[items(o.p).filter(t=>mine.has(key(t))).length+(o.f==x.f?.1:0),o]).filter(a=>a[0]>=1).sort((a,b)=>b[0]-a[0]).slice(0,8).map(a=>a[1].n);
 const ps=[...new Set(items(x.p).map(t=>alias.get(key(t))).filter(Boolean))];
 return `<h1>${esc(x.n)}</h1><p class="kind">${esc(x.f)}. From Suno’s wheel.</p>
 <p class="prompt">${items(x.p).map(genre).join(', ')}</p>
 <div class="act">${blendButton(x.n)}${x.u.map((u,i)=>out(`https://suno.com/song/${u}`,`Listen to sample ${i+1}`)).join('')}</div>`+
 wheelNotes(x.n)+
 (ps.length?`<h2>Where it comes from</h2><p class="src">The real genres named in its prompt</p>${ps.map(k=>`<section><h2>${genre(k)}</h2>${lineage(k)}</section>`).join('')}`:'')+
 (near.length?`<h2>Shares prompt items with</h2><p class="near">${near.map(n=>link(n)).join('')}</p>`:'')}

function tagView(t){
 const on=D.wheel.filter(w=>items(w.p).some(i=>key(i)==key(t)));
 const k=alias.get(key(t));
 return `<h1>${esc(k||t)}</h1>${k?lineage(k):`<p class="todo">No page for “${esc(t)}” yet. It may be a genre, an instrument or a production term.</p>`}
 <h2>On the wheel</h2><p class="src">${on.length} ${on.length==1?'genre uses':'genres use'} it in the prompt</p><p class="near">${on.map(w=>link(w.n)).join('')||'None.'}</p>`}

let playing=null;
function stop(){if(!playing)return;playing.stop();playing=null;cursor()}
function start(t,from){
 stop();
 playing=play(t,from,!t.sections,()=>{playing=null;cursor()});
 playing.tech=t;
 const frame=()=>{if(!playing)return;cursor();requestAnimationFrame(frame)};frame()}
function cursor(){
 const at=playing?playing.position():null;
 for(const r of document.querySelectorAll('.roll')){
  const head=r.querySelector('.head'),x=at===null?0:+r.dataset.left+(at%r.dataset.steps)*r.dataset.w;
  head.setAttribute('x1',x);head.setAttribute('x2',x);head.setAttribute('visibility',at===null?'hidden':'visible')}
 for(const row of document.querySelectorAll('.arr tr[data-from]'))row.classList.toggle('now',at!==null&&at>=row.dataset.from*16&&at<row.dataset.to*16)}

function download(t){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([midiFile(t)],{type:'audio/midi'}));
 a.download=t.id+'.mid';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

// a blend change keeps the entry as it is, so a clip or a pattern plays on
function refresh(){
 drawBlend();const y=$('#rows').scrollTop;drawList();$('#rows').scrollTop=y;
 const b=$('#entry [data-blend]');if(b)b.textContent=blend.includes(b.dataset.toggle)?'Remove from blend':'Add to blend'}
function route(){
 const m=decodeURIComponent(location.hash.slice(1)).match(/^(entry|tag)=(.+)$/);
 stop();
 document.body.classList.toggle('reading',!!m);
 const x=m&&m[1]=='entry'&&byName.get(m[2]);
 if(m&&m[1]=='tag'){cur='';$('#entry').innerHTML=back+tagView(m[2])}
 else{const item=x||byName.get(cur||D.entries[0].name);cur=item.n;if(x)tab=item.tab;
  $('#entry').innerHTML=back+(item.full?fullView(item.full):item.tech?techView(item.tech):wheelView(item))}
 const y=$('#rows').scrollTop;drawList();$('#rows').scrollTop=y;$('#entry').scrollTop=0;if(m)window.scrollTo(0,0)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id=='theme'){const t=root.dataset.theme=='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.theme=t}catch{}themeLabel()}
 else if(d.open)location.hash='entry='+encodeURIComponent(d.open);
 else if(d.tag)location.hash='tag='+encodeURIComponent(d.tag);
 else if(d.tab){tab=d.tab;$('#q').value='';$('#fam').value='';drawList();$('#rows').scrollTop=0;if(document.body.classList.contains('reading'))location.hash=''}
 else if('back' in d)location.hash='';
 else if(d.play)start(techs.get(d.play),+d.from);
 else if('stop' in d)stop();
 else if(d.midi)download(techs.get(d.midi));
 else if(d.toggle){const n=d.toggle;if(blend.includes(n)){blend=blend.filter(x=>x!=n);delete hue[n]}else blend.push(n);refresh()}
 else if(d.move){const[i,s]=d.move.split(',').map(Number);[blend[i],blend[i+s]]=[blend[i+s],blend[i]];refresh()}});
$('#fam').innerHTML='<option value="">Any</option>'+[...new Set(all.map(x=>x.f).filter(Boolean))].map(f=>`<option>${esc(f)}</option>`).join('');
$('#q').oninput=$('#fam').onchange=()=>{drawList();$('#rows').scrollTop=0};
addEventListener('hashchange',route);
drawBlend();route();
