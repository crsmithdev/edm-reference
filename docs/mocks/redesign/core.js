// What the three mocks share: the data, search, blend, player and the text of each entry. Each mock draws it its own way through V.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),key=s=>s.trim().toLowerCase(),items=p=>p.split(',').map(s=>s.trim()).filter(Boolean);
const MAX=1000,CLIPS=location.hostname=='aleph.home'?'/shelf/i/20261230-104852-rov0/clips/':'clips/';
const FAMS={ // family: [two letters, line colour, ink on it]
'House':['Ho','#f2a900','#1c1300'],'Techno':['Te','#d7263d','#fff'],'Trance':['Tr','#1b75bc','#fff'],'Bass':['Ba','#6a3fa0','#fff'],
'Breakbeat and drum and bass':['Bb','#00843d','#fff'],'Hard dance and hardcore':['Hd','#e8590c','#1c0800'],'Disco and synth':['Di','#e667a8','#2b0419'],
'Electro and breaks':['El','#00a3a1','#001f1e'],'Ambient and downtempo':['Am','#7fb7d6','#04202e'],'Electronica':['Ec','#8a9a1e','#141700'],
'Latin and Brazilian club':['La','#b5442e','#fff'],'African club':['Af','#7a4b1e','#fff'],'Asian club':['As','#c2185b','#fff'],
'Industrial and noise':['In','#5c6670','#fff'],'Experimental':['Ex','#9c89b8','#1a1029'],'Pop and wave':['Po','#3d5afe','#fff'],
'Phonk and internet':['Ph','#a3d13b','#152000'],'Game and chip':['Ga','#2bb673','#00210f']};
const fam=f=>FAMS[f]||['Su','var(--mute)','var(--page)'];
const HUES=['#ffbf1f','#63c9ff','#ff86b3','#7ddc8f','#c4a5ff','#ff9466'];
const TABS=[['genres','Genres'],['wheel','Suno wheel'],['structures','Structures'],['basslines','Basslines'],['drums','Drums'],['sounds','Sounds']];
const clips=new Map(D.clips.map(c=>[c.id,c])),techs=new Map(D.techniques.map(t=>[t.id,t]));
const BPM=/(\d+)(?:\s*(?:-|to|–)\s*\d+)?\s*bpm/i,KEY=/\b([A-G])(#|♯|b|♭| sharp| flat)? (major|minor)\b/i;
const bpmOf=p=>+(p.match(BPM)||[])[1]||0,keyOf=p=>{const m=p.match(KEY);return m?m[1].toUpperCase()+({'#':'♯','♯':'♯',' sharp':'♯','b':'♭','♭':'♭',' flat':'♭'}[(m[2]||'').toLowerCase()]||'')+(m[3].toLowerCase()=='minor'?'m':''):''};
const all=[
 ...D.entries.map(e=>({n:e.name,tab:'genres',p:e.prompt,f:e.family,full:e,clip:e.clip,bpm:bpmOf(e.prompt),k:keyOf(e.prompt),hay:[e.name,...e.synonyms,e.family,e.prompt,...e.from,...e.to,...['definition','origin','groove','palette'].flatMap(k=>e[k].map(x=>x[0])),...e.references.map(r=>r.artist+' '+r.title)]})),
 ...D.wheel.map(w=>({n:w.n,tab:'wheel',p:w.p,f:w.f,u:w.u,bpm:bpmOf(w.p),k:keyOf(w.p),hay:[w.n,w.p,w.f]})),
 ...D.techniques.map(t=>({n:t.name,tab:t.tab,p:t.words,f:'',tech:t,bpm:t.bpm,k:'',hay:[t.name,t.summary,t.words]}))];
for(const x of all)x.hay=x.hay.join(' ').toLowerCase();
const byName=new Map(all.map(x=>[x.n,x])),fullByKey=new Map(D.entries.flatMap(e=>[e.name,...e.synonyms].map(n=>[key(n),e.name])));
const find=n=>byName.get(fullByKey.get(key(n)));

const S={tab:'genres',q:'',fam:'',lo:0,hi:0,heard:false,sort:'name',cur:'Acid house',blend:['Acid house','303 acid line'],hue:{},more:200};
const V={};
const colour=n=>S.hue[n]||(S.hue[n]=HUES.find(h=>!S.blend.some(b=>S.hue[b]==h))||HUES[S.blend.indexOf(n)%6]);

function results(){
 const words=key(S.q).split(/\s+/).filter(Boolean),q=key(S.q);
 let r=all.filter(x=>(words.length?words.every(w=>x.hay.includes(w)):x.tab==S.tab)&&(!S.fam||x.f==S.fam)&&(!S.lo||x.bpm>=S.lo)&&(!S.hi||(x.bpm&&x.bpm<=S.hi))&&(!S.heard||x.clip));
 const by={name:(a,b)=>a.n.localeCompare(b.n),bpm:(a,b)=>(a.bpm||999)-(b.bpm||999)||a.n.localeCompare(b.n),key:(a,b)=>(a.k||'~').localeCompare(b.k||'~')||a.bpm-b.bpm,family:(a,b)=>(a.f||'~').localeCompare(b.f||'~')||a.bpm-b.bpm}[S.sort];
 r.sort(by);if(S.desc)r.reverse();
 if(q){const rank=x=>(key(x.n)==q?8:0)+(key(x.n).startsWith(q)?4:0)+(key(x.n).includes(q)?2:0)+(x.full?1:0);r.sort((a,b)=>rank(b)-rank(a))}
 return r}

// the blend rule: one item from each in turn, skip repeats, keep the first tempo and the first key
function weave(){
 const taken=new Set(),seen=new Set(),o=[];
 const lists=S.blend.map(n=>({n,v:items(byName.get(n).p).filter(t=>{const k=/\bbpm\b/i.test(t)?'t':/^[A-G](#|♯|b|♭| sharp| flat)? (major|minor)$/i.test(t)?'k':'';if(!k)return true;if(taken.has(k))return false;taken.add(k);return true})}));
 for(let i=0;i<Math.max(0,...lists.map(l=>l.v.length));i++)for(const l of lists){const t=l.v[i];if(!t||seen.has(key(t)))continue;seen.add(key(t));o.push({t,n:l.n})}
 return o}

// icons: one 20px set, 1.75 stroke
const I=(d,s='')=>`<svg class="i" viewBox="0 0 20 20" aria-hidden="true" ${s}>${d}</svg>`;
const ICON={play:I('<path d="M6 4.2v11.6L15.6 10z" fill="currentColor"/>'),pause:I('<path d="M6 4.5h2.8v11H6zM11.2 4.5H14v11h-2.8z" fill="currentColor" stroke="none"/>'),
 add:I('<path d="M10 4v12M4 10h12"/>'),x:I('<path d="M5 5l10 10M15 5L5 15"/>'),check:I('<path d="M4 10.5l4 4 8-9"/>'),left:I('<path d="M12 4l-6 6 6 6"/>'),right:I('<path d="M8 4l6 6-6 6"/>'),
 search:I('<circle cx="9" cy="9" r="5"/><path d="M13 13l4 4"/>'),sun:I('<circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>'),
 wide:I('<path d="M3 4h14v12H3zM8 4v12"/>'),down:I('<path d="M10 3v10M6 9.5l4 4 4-4M4 17h12"/>'),up:I('<path d="M4 12.5L10 7l6 5.5"/>')};

// text of the entries
const out=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const link=(n,l=n)=>`<button class="link" data-open="${esc(n)}">${esc(l)}</button>`;
const genre=t=>{const g=find(t);return g?link(g.n,t):`<span>${esc(t)}</span>`};
const none='<em>None listed in the source</em>';
function clipText(c){return `${out(c.licenseUrl,c.license)}. Source: ${out(c.source,c.itemTitle)}. ${c.licenseNote?esc(c.licenseNote)+' ':''}${esc(c.evidence)} ${c.tempoEstimate?`A script estimated ${c.tempoEstimate} BPM. `:''}Nobody has checked this clip by ear.`}
function parts(x){
 const ids=[],cite=ss=>`<cite>${[].concat(ss||[]).map(s=>{if(!ids.includes(s))ids.push(s);return `<a href="${esc(D.sources[s].url)}" target="_blank" rel="noopener" title="${esc(D.sources[s].title)}">${ids.indexOf(s)+1}</a>`}).join('')}</cite>`;
 const facts=(a,bare='')=>a.map(([t,s])=>`<p>${esc(t)}${s.length?cite(s):bare}</p>`).join(''),tpl=' <span class="note">Producer template, not sourced.</span>';
 let r=[];
 if(x.full){const e=x.full;r=[
  ['About',facts(e.definition)+facts(e.origin)],
  ['Lineage',`<dl class="kv"><dt>Came from</dt><dd>${e.from.map(genre).join(', ')||none}</dd><dt>Led to, or includes</dt><dd>${e.to.map(genre).join(', ')||none}</dd></dl><p class="note">Source${cite(e.lineageCite)}</p>`],
  ['Sound',`<dl class="kv"><dt>Tempo</dt><dd>${facts(e.tempo)}</dd><dt>Groove</dt><dd>${facts(e.groove,tpl)}</dd><dt>Palette</dt><dd>${facts(e.palette,tpl)}</dd></dl>`],
  ['Structure',`${barsView(e.structure)}<p class="note">${esc(e.structureNote)}</p>`],
  ['Techniques',`<ul class="plain">${e.techniques.map(i=>{const t=techs.get(i);return `<li>${link(t.name)} ${esc(t.summary)}</li>`}).join('')}</ul>`],
  ['Reference tracks',`<ul class="plain tracks">${e.references.map(t=>`<li><b>${out(t.url,`${t.artist}: ${t.title}`)}</b> ${t.year||''}${t.origin?' <span class="tag">Landmark</span>':''}<br>${esc(t.why)}${cite(t.cite)}</li>`).join('')}</ul><p class="note">Copyrighted records, linked and not copied. ${e.refNote?esc(e.refNote):''}</p>`]];
  if(e.clip)r.push(['About the clip',`<p class="note">${clipText(clips.get(e.clip))}</p>`]);if(e.clipNote)r.push(['Clip note',`<p class="note">${esc(e.clipNote)}</p>`])}
 else if(x.tech){const t=x.tech,fill=s=>s.replace(/\{(\w+)(?:\.(\w+))?\}/g,(m,a,b)=>b?t.voices[a][b]:a=='accent'?ACCENT:t[a]),names=Object.keys(t.parts),steps=n=>t.sections?Math.ceil(Math.max(...t.parts[n].map(x=>x[0]+x[1]))/16)*16:t.bars*16;r=[
  ['Pattern',`<p>${esc(t.summary)}</p><div class="row"><button class="btn main" data-tech="${t.id}">${ICON.play}Play pattern</button><button class="btn" data-midi="${t.id}">${ICON.down}Download MIDI</button></div>${names.map(n=>rollView(n,t.parts[n],steps(n))).join('')}`],
  ['Recipe',`<dl class="kv">${t.recipe.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${esc(fill(v))}</dd>`).join('')}</dl>`],
  ['Facts',`<ul class="plain">${t.facts.map(([f,s])=>`<li>${esc(f)}${s?cite(s):''}</li>`).join('')}</ul>`],
  ['Similar',`<ul class="plain">${t.similar.map(([i,why])=>`<li>${link(techs.get(i).name)} ${esc(why)}</li>`).join('')}</ul>`],
  ['Used in',`<p class="flow">${D.entries.filter(e=>e.techniques.includes(t.id)).slice(0,60).map(e=>link(e.name)).join('')}</p>`]]}
 else{const mine=new Set(items(x.p).map(key)),near=all.filter(o=>o.u&&o!=x).map(o=>[items(o.p).filter(t=>mine.has(key(t))).length+(o.f==x.f?.1:0),o]).filter(a=>a[0]>=1).sort((a,b)=>b[0]-a[0]).slice(0,10);r=[
  ['Listen on Suno',`<p class="flow">${x.u.map((u,i)=>out(`https://suno.com/song/${u}`,`Sample ${i+1}`)).join('')}</p>`],
  ...(D.soundNotes[x.n]?[['How it sounds',`<p>${esc(D.soundNotes[x.n])}</p><p class="note">Claude’s reading of the prompt, not a sourced fact.</p>`]]:[]),
  ['Genres in the prompt',`<p class="flow">${items(x.p).map(genre).join('')}</p>`],['Shares words with',`<p class="flow">${near.map(a=>link(a[1].n)).join('')}</p>`]]}
 if(ids.length)r.push(['Sources',`<ol>${ids.map(s=>`<li>${out(D.sources[s].url,D.sources[s].title)}</li>`).join('')}</ol>`]);
 return r}
// the structure as blocks whose width is their bars
const barsView=s=>{return `<ol class="bars">${s.map(([n,b,w])=>`<li style="--b:${b}"><i></i><b>${esc(n)}</b><span>${b} bars</span><p>${esc(w)}</p></li>`).join('')}</ol>`};
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function rollView(name,notes,steps){
 const drum=DRUMS[name],ps=drum?[notes[0][2]]:[...new Set(notes.map(n=>n[2]))].sort((a,b)=>b-a),left=44,w=Math.max(7,Math.min(30,Math.round(560/steps))),h=drum?20:15,W=left+steps*w,H=ps.length*h;
 let s='';for(let i=0;i<=steps;i+=steps>64?16:4)s+=`<line x1="${left+i*w}" x2="${left+i*w}" y1="0" y2="${H}" opacity="${i%16?.15:.4}"/>`;
 ps.forEach((p,i)=>s+=`<text x="4" y="${i*h+h/2+4}">${drum?esc(name):NOTE[p%12]+(Math.floor(p/12)-1)}</text>`);
 for(const [st,d,p,v] of notes)s+=`<rect x="${left+st*w+1}" y="${(drum?0:ps.indexOf(p))*h+2}" width="${Math.max(d*w-2,2)}" height="${h-4}" rx="1.5" opacity="${(.3+.7*(v/127)**2).toFixed(2)}"/>`;
 return `<div class="roll"><svg width="${W}" height="${H}" role="img" aria-label="${esc(name)}: ${notes.length} notes">${s}</svg></div>`}

// peaks: 160 loudness steps of the real clip
const B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const peak=id=>D.peaks[id]&&[...D.peaks[id][1]].map(c=>B64.indexOf(c)/63),long=id=>D.peaks[id]?.[0]||0;
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function wave(id,n=160){const p=peak(id);if(!p)return '';const g=160/n,v=Array.from({length:n},(_,i)=>Math.max(...p.slice(i*g,(i+1)*g))**2.2); // squared, so quiet passages show
 return `<svg class="wave" viewBox="0 0 ${n*3} 60" preserveAspectRatio="none" aria-hidden="true"><path d="${v.map((h,i)=>`M${i*3} ${(30-h*28-1).toFixed(1)}h2v${(h*56+2).toFixed(1)}h-2z`).join('')}"/></svg>`}
const seekable=(id,n)=>`<div class="seek" data-seek="${id}" role="slider" tabindex="0" aria-label="Position in the clip" aria-valuemin="0" aria-valuemax="${long(id)}" aria-valuenow="0"><div class="base">${wave(id,n)}</div><div class="done">${wave(id,n)}</div></div>`;

const audio=new Audio();audio.preload='none';
const P={n:'',id:'',tech:null};
function playClip(n){const x=byName.get(n);if(!x?.clip)return;stopTech();
 if(P.id!=x.clip){P.id=x.clip;audio.src=CLIPS+clips.get(x.clip).file;audio.currentTime=0}P.n=n;
 audio.paused?audio.play().catch(()=>{}):audio.pause();drawPlayer()}
function stopTech(){if(P.tech){P.tech.stop();P.tech=null}}
function playTech(id){const t=techs.get(id),was=P.tech;stopTech();audio.pause();if(was?.id==id)return drawPlayer();P.tech=Object.assign(play(t,0,!t.sections,()=>{P.tech=null;drawPlayer()}),{id});drawPlayer()}
const playing=n=>P.n==n&&!audio.paused;
function drawPlayer(){V.deck();
 $$('[data-clip]').forEach(b=>{const on=playing(b.dataset.clip);b.innerHTML=(on?ICON.pause:ICON.play)+(b.dataset.label!=null?`<span>${on?'Pause':'Play clip'}</span>`:'');b.classList.toggle('live',on);b.setAttribute('aria-label',(on?'Pause ':'Play ')+b.dataset.clip)});
 $$('[data-tech]').forEach(b=>b.innerHTML=P.tech?.id==b.dataset.tech?`${ICON.pause}Stop pattern`:`${ICON.play}Play pattern`);tick()}
function tick(){const d=audio.duration||long(P.id)||1,f=audio.currentTime/d;$$(`[data-seek]`).forEach(s=>{const on=s.dataset.seek==P.id;s.style.setProperty('--p',on?f:0);if(on)s.setAttribute('aria-valuenow',Math.round(audio.currentTime))});
 $$('[data-time]').forEach(t=>t.textContent=t.dataset.time==P.id?`${clock(audio.currentTime)} / ${clock(d)}`:clock(long(t.dataset.time)));V.tick?.(f)}
audio.ontimeupdate=tick;audio.onplay=audio.onpause=audio.onended=()=>drawPlayer();

const clipBtn=(x,label)=>x.clip?`<button class="pl" data-clip="${esc(x.n)}" ${label?'data-label':''} aria-label="Play ${esc(x.n)}">${ICON.play}${label?'<span>Play clip</span>':''}</button>`:label?'':'<span class="pl off"></span>';
const addBtn=(x,label)=>{const on=S.blend.includes(x.n);return `<button class="add ${on?'in':''}" data-toggle="${esc(x.n)}" aria-pressed="${on}" aria-label="${on?'Remove':'Add'} ${esc(x.n)}" ${on?`style="--c:${colour(x.n)}"`:''} ${label?'data-label':''}>${on?ICON.check:ICON.add}${label?`<span>${on?'In the blend':'Add to blend'}</span>`:''}</button>`};
const meta=x=>[x.bpm?`${x.bpm} BPM`:'',x.k].filter(Boolean).join(', ');

function draw(){S.rows=results();V.list(S.rows);V.entry(byName.get(S.cur));V.blend(weave());drawPlayer()}
function list(){S.more=200;S.rows=results();V.list(S.rows);drawPlayer()}
function select(n,scroll=true){S.cur=n;history.replaceState(null,'','#'+encodeURIComponent(n));document.body.classList.add('reading');V.entry(byName.get(n));
 $$('[data-row]').forEach(r=>r.classList.toggle('at',r.dataset.row==n));if(scroll)$('[data-row].at')?.scrollIntoView({block:'nearest'});drawPlayer()}
function toggle(n){if(S.blend.includes(n)){S.blend=S.blend.filter(b=>b!=n);delete S.hue[n]}else S.blend.push(n);
 $$('.add').filter(b=>b.dataset.toggle==n).forEach(b=>b.outerHTML=addBtn(byName.get(n),b.dataset.label!=null));V.blend(weave())}
const theme=t=>{document.documentElement.dataset.theme=t;try{localStorage.mockTheme=t}catch{}};
document.addEventListener('click',e=>{
 const s=e.target.closest('[data-seek]');if(s){const r=s.getBoundingClientRect(),f=(e.clientX-r.left)/r.width,id=s.dataset.seek;if(P.id!=id){const o=all.find(x=>x.clip==id&&x.n==S.cur)||all.find(x=>x.clip==id);P.n='';playClip(o.n)}
  const go=()=>{audio.currentTime=f*(audio.duration||long(id));tick()};audio.readyState?go():audio.addEventListener('loadedmetadata',go,{once:true});return}
 const b=e.target.closest('button,[data-row]');if(!b)return;const d=b.dataset;
 if(d.clip)playClip(d.clip);else if(d.tech)playTech(d.tech);else if(d.toggle)toggle(d.toggle);else if(d.open){const x=byName.get(d.open);select(d.open);V.opened?.(x)}
 else if(d.row)select(d.row,false);
 else if(d.midi){const t=techs.get(d.midi),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([midiFile(t)]));a.download=t.id+'.mid';a.click()}
 else if(d.fam!=null){S.fam=S.fam==d.fam?'':d.fam;if(!S.q&&S.tab!='genres'&&FAMS[d.fam])S.tab='genres';list()}
 else if(d.tab){S.tab=d.tab;S.fam='';S.q='';$('#q').value='';list()}
 else if(d.sort){S.desc=S.sort==d.sort&&!S.desc;S.sort=d.sort;list()}
 else if(d.move){const [i,m]=d.move.split(',').map(Number);[S.blend[i],S.blend[i+m]]=[S.blend[i+m],S.blend[i]];V.blend(weave())}
 else if('theme' in d)theme(document.documentElement.dataset.theme=='dark'?'light':'dark');
 else if('wide' in d)document.body.classList.toggle('wide');else if('back' in d)document.body.classList.remove('reading');
 else if('tall' in d){document.body.classList.toggle('tall')}
 else if('clear' in d){S.blend=[];S.hue={};draw()}
 else if('reset' in d){S.q='';S.fam='';S.lo=S.hi=0;S.heard=false;$('#q').value='';$('#lo').value=$('#hi').value='';$('#heard').checked=false;list()}
 else if('copy' in d)navigator.clipboard?.writeText(weave().map(o=>o.t).join(', ')).then(()=>{const t=b.querySelector('span')||b;const w=t.textContent;t.textContent='Copied';setTimeout(()=>t.textContent=w,1500)})});
addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')){if(e.key=='Escape')e.target.blur();return}if(e.ctrlKey||e.metaKey||e.altKey)return;
 const i=S.rows.findIndex(x=>x.n==S.cur),step=m=>{const x=S.rows[Math.max(0,Math.min(S.rows.length-1,i+m))];if(x){e.preventDefault();select(x.n)}};
 if(e.key=='/'){e.preventDefault();$('#q').focus()}else if(e.key=='ArrowDown')step(1);else if(e.key=='ArrowUp')step(-1);
 else if(e.key=='a')toggle(S.cur);else if(e.key==' '&&!e.target.matches('button,a')){e.preventDefault();const x=byName.get(S.cur);x.tech?playTech(x.tech.id):playClip(S.cur)}});
function start(){
 $('#q').oninput=e=>{S.q=e.target.value;list()};for(const k of ['lo','hi'])$('#'+k).oninput=e=>{S[k]=+e.target.value;list()};$('#heard').onchange=e=>{S.heard=e.target.checked;list()};
 const h=decodeURIComponent(location.hash.slice(1));if(byName.has(h))S.cur=h;draw()}
const filters=`<label class="field search">${ICON.search}<input id="q" type="search" placeholder="Search genres, sounds, artists" aria-label="Search" autocomplete="off"><kbd>/</kbd></label>
<span class="field bpm"><input id="lo" inputmode="numeric" placeholder="60" aria-label="Lowest BPM" maxlength="3"><i>to</i><input id="hi" inputmode="numeric" placeholder="200" aria-label="Highest BPM" maxlength="3"><b>BPM</b></span>
<label class="check"><input id="heard" type="checkbox">Has clip</label>`;
