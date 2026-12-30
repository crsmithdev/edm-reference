const MAX=1000,HUES=['#ffcb6b','#82aaff','#c3e88d','#f78c6c','#c792ea','#89ddff'];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),key=s=>s.trim().toLowerCase(),items=p=>p.split(',').map(s=>s.trim()).filter(Boolean);

// a section: [id, label, two letters, colour]
const TABS=[['genres','Genres','Ge','#ff9cda'],['wheel','Suno wheel','Su','#a9afd1'],['structures','Structures','St','#c3e88d'],['chords','Chords','Ch','#82aaff'],['basslines','Basslines','Ba','#c792ea'],['drums','Drums','Dr','#f78c6c'],['sounds','Sounds','So','#89ddff'],['instruments','Instruments','In','#ffcb6b']];
const TAB=Object.fromEntries(TABS.map(t=>[t[0],t]));
const FAMS={House:['Ho','#ffcb6b'],Techno:['Te','#ff7088'],Trance:['Tr','#82aaff'],Bass:['Ba','#c792ea'],'Breakbeat and drum and bass':['Bb','#c3e88d'],'Hard dance and hardcore':['Hd','#f78c6c'],'Disco and synth':['Di','#ff9cda'],'Electro and breaks':['El','#5fe0c7'],'Ambient and downtempo':['Am','#89ddff'],Electronica:['Ec','#d9e07a'],'Latin and Brazilian club':['La','#e8907a'],'African club':['Af','#d9a066'],'Asian club':['As','#f48fb1'],'Industrial and noise':['In','#9aa6d6'],Experimental:['Ex','#b4a7f5'],'Pop and wave':['Po','#7f9bff'],'Phonk and internet':['Ph','#a5e05b'],'Game and chip':['Ga','#6fd59a'],
 Electronic:['El','#89ddff'],Rock:['Ro','#f78c6c'],'Latin, African and Caribbean':['La','#ff9cda'],'Hip-hop':['Hh','#ffcb6b'],Pop:['Po','#82aaff'],'R&B, soul and gospel':['Rb','#c792ea'],'Folk and country':['Fo','#c3e88d'],'Classical, score and world':['Cl','#e6d3a8'],Metal:['Me','#ff7088'],Traditional:['Tr','#a9afd1'],Jazz:['Ja','#5fe0c7']};

const clips=new Map(D.clips.map(c=>[c.id,c])),techs=new Map(D.techniques.map(t=>[t.id,t]));
const users=Map.groupBy(D.entries.flatMap(e=>e.techniques.map(i=>[i,e])),x=>x[0]),usedIn=t=>(users.get(t.id)||[]).map(x=>x[1]);
const bpmOf=p=>+(p.match(/(\d+)(?:\s*(?:-|to|–)\s*\d+)?\s*bpm/i)||[])[1]||0;
const keyOf=p=>{const m=p.match(/\b([A-G])(#|♯|b|♭| sharp| flat)? (major|minor)\b/i);return m?m[1].toUpperCase()+({'#':'♯','♯':'♯',' sharp':'♯',b:'♭','♭':'♭',' flat':'♭'}[(m[2]||'').toLowerCase()]||'')+(m[3].toLowerCase()=='minor'?'m':''):''};
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FLAT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],pitchName=p=>NOTE[p%12]+(Math.floor(p/12)-1);
// the keys that are written with flats
const spell=(at,mode)=>((mode=='minor'?[0,2,3,5,7,10]:[1,3,5,6,8,10]).includes(at)?FLAT:NOTE);

// every thing that has a list row and can join the blend, by name; g is its family or its kind
const all=[
 ...D.entries.map(e=>({n:e.name,tab:'genres',p:e.prompt,g:e.family,full:e,clip:e.clip,bpm:bpmOf(e.prompt),k:keyOf(e.prompt),
  hay:[e.name,...e.synonyms,e.family,e.prompt,...e.from,...e.to,...['definition','origin','tempo','groove','palette'].flatMap(k=>e[k].map(x=>x[0])),...e.references.map(r=>r.artist+' '+r.title),...e.techniques.map(i=>techs.get(i).name)]})),
 ...D.techniques.map(t=>({n:t.name,tab:t.tab,p:t.words,g:t.kind,tech:t,bpm:t.bpm||0,k:t.harmony?NOTE[t.harmony.key%12]+(t.harmony.mode=='minor'?'m':''):'',
  hay:[t.name,t.summary,t.words,t.kind,t.by||'',t.year||'',...t.facts.map(x=>x[0]),...t.recipe.flat(),...(t.heard||[]).flatMap(h=>h.slice(0,2)),...usedIn(t).map(e=>e.name)]})),
 ...D.wheel.map(w=>({n:w.n,tab:'wheel',p:w.p,g:w.f,u:w.u,bpm:bpmOf(w.p),k:keyOf(w.p),hay:[w.n,w.p,w.f,D.soundNotes[w.n]||'',...Object.values(D.mock.notes[w.n]||{})]}))];
for(const x of all)x.hay=x.hay.join(' ').toLowerCase();
const byName=new Map(all.map(x=>[x.n,x])),fullByKey=new Map(D.entries.flatMap(e=>[e.name,...e.synonyms].map(n=>[key(n),e.name])));
const mark=x=>x.tech?TAB[x.tab].slice(2):FAMS[x.g],bullet=x=>`<span class="bul" style="--l:${mark(x)[1]}" aria-hidden="true">${mark(x)[0]}</span>`;

const S={tab:'genres',scope:'',q:'',group:'',lo:0,hi:0,heard:false,sort:'',desc:false,cur:'Acid house',key:null,blend:['Acid house','303 acid line'],hue:{},rows:[]};
const colour=n=>S.hue[n]??=HUES.find(h=>!S.blend.some(b=>S.hue[b]==h))||HUES[S.blend.indexOf(n)%HUES.length];

// icons: one 20 px set, 1.75 stroke
const I=d=>`<svg class="i" viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const ICON={play:I('<path d="M6 4.2v11.6L15.6 10z" fill="currentColor"/>'),pause:I('<path d="M6 4.5h2.8v11H6zM11.2 4.5H14v11h-2.8z" fill="currentColor" stroke="none"/>'),add:I('<path d="M10 4v12M4 10h12"/>'),x:I('<path d="M5 5l10 10M15 5L5 15"/>'),check:I('<path d="M4 10.5l4 4 8-9"/>'),left:I('<path d="M12 4l-6 6 6 6"/>'),right:I('<path d="M8 4l6 6-6 6"/>'),
 sun:I('<circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>'),wide:I('<path d="M3 4h14v12H3zM8 4v12"/>'),down:I('<path d="M10 3v10M6 9.5l4 4 4-4M4 17h12"/>'),up:I('<path d="M4 12.5L10 7l6 5.5"/>')};

/* ---------- small drawings ---------- */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',long=id=>D.peaks[id]?.[0]||0;
// peaks holds 160 loudness steps of each clip; the power makes quiet passages show
function wave(id,n=160){
 const p=[...D.peaks[id]?.[1]||''].map(c=>B64.indexOf(c)/63),g=160/n;
 return `<svg class="wave" viewBox="0 0 ${n*3} 60" preserveAspectRatio="none" aria-hidden="true"><path d="${p.length?Array.from({length:n},(_,i)=>Math.max(...p.slice(i*g,(i+1)*g))**2.2).map((h,i)=>`M${i*3} ${(29-h*28).toFixed(1)}h2v${(h*56+2).toFixed(1)}h-2z`).join(''):''}"/></svg>`}
/** A pattern as a thumbnail: a lane per drum, notes by height, or a form whose blocks rise with the number of parts. */
function mini(t,steps=32){
 let d='',W,H=24;
 if(t.sections){W=t.sections.reduce((n,s)=>n+s[1],0);const most=Math.max(...t.sections.map(s=>s[2].length));let at=0;for(const [,b,on] of t.sections){const h=4+20*on.length/most;d+=`M${at} ${24-h}h${b-W/160}v${h}h${W/160-b}z`;at+=b}}
 else{
  W=Math.min(steps,t.bars*16);
  const drum=Object.keys(t.parts).filter(n=>DRUMS[n]),tune=Object.entries(t.parts).filter(([n])=>!DRUMS[n]),beat=t.tab=='drums'||!tune.length;
  if(beat)drum.forEach((n,i)=>{const h=H/drum.length;for(const [s,,,v] of t.parts[n])if(s<W)d+=`M${s} ${(i*h).toFixed(1)}h.8v${(h*(v<70?.4:.8)).toFixed(1)}h-.8z`});
  else{const notes=(t.tab=='chords'?tune.filter(([n])=>n!='bass'):tune).flatMap(x=>x[1]).filter(n=>n[0]<W),lo=Math.min(...notes.map(n=>n[2])),span=Math.max(5,Math.max(...notes.map(n=>n[2]))-lo);
   for(const [s,l,p] of notes)d+=`M${s} ${((1-(p-lo)/span)*20.5).toFixed(1)}h${Math.max(.6,Math.min(l,W-s)-.2).toFixed(1)}v3.5h-${Math.max(.6,Math.min(l,W-s)-.2).toFixed(1)}z`}}
 return `<svg class="mini" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`}
const memo={},thumb=x=>memo[x.n]??=x.clip?wave(x.clip,40):x.tech?.parts?mini(x.tech):'';
const seekBar=(what,label,art)=>`<div class="seek" ${what} role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="base">${art}</div><div class="done">${art}</div></div>`;

/* ---------- the list ---------- */
function results(group=S.group){
 const q=key(S.q),words=q.split(/\s+/).filter(Boolean),found=all.filter(x=>(!S.lo||x.bpm>=S.lo)&&(!S.hi||x.bpm&&x.bpm<=S.hi)&&words.every(w=>x.hay.includes(w)));
 S.found=found;
 const tab=words.length?S.scope:S.tab,r=found.filter(x=>(!tab||x.tab==tab)&&(!group||x.g==group)&&(!S.heard||x.tab!='genres'||x.clip));
 const name=(a,b)=>a.n.localeCompare(b.n),by={name,bpm:(a,b)=>(a.bpm||999)-(b.bpm||999)||name(a,b),key:(a,b)=>(a.k||'~').localeCompare(b.k||'~')||a.bpm-b.bpm,group:(a,b)=>a.g.localeCompare(b.g)||a.bpm-b.bpm,year:(a,b)=>(+(a.tech?.year.match(/\d{4}/)||[9999])[0])-(+(b.tech?.year.match(/\d{4}/)||[9999])[0])};
 if(S.sort){r.sort(by[S.sort]);if(S.desc)r.reverse()}
 else if(words.length){const rank=x=>(key(x.n)==q?8:0)+(key(x.n).startsWith(q)?4:0)+(key(x.n).includes(q)?2:0)+(x.tab!='wheel'?1:0);r.sort((a,b)=>rank(b)-rank(a))}
 else if(['genres','wheel'].includes(tab))r.sort(name);
 return r}
const COL={ // the parts of a row: [heading, sort key, class, cell]
 play:['','','',x=>playBtn(x)],bul:['','','',bullet],name:['Name','name','',x=>`<b>${esc(x.n)}</b>`],bpm:['BPM','bpm','num',x=>`<span class="num">${x.bpm||''}</span>`],key:['Key','key','lg',x=>`<span class="lg">${x.k}</span>`],
 group:['Family','group','lg',x=>`<span class="lg">${esc(x.tech?TAB[x.tab][1]:x.g)}</span>`],art:['','','lg',x=>`<span class="pre lg" style="--l:${mark(x)[1]}">${thumb(x)}</span>`],
 prompt:['Prompt','','lg',x=>`<span class="lg">${esc(x.p)}</span>`],roman:['Chords','','lg',x=>`<span class="lg">${x.tech.harmony.list.map(c=>esc(c[0])).join(' ')}</span>`],by:['Maker','','lg',x=>`<span class="lg">${esc(x.tech.by)}</span>`],year:['Year','year','lg',x=>`<span class="lg">${esc(x.tech.year)}</span>`],add:['','','',x=>addBtn(x)]};
const PATTERN=['play name bpm art add','32px minmax(0,1fr) 44px 150px 32px'];
const VIEW={genres:['play bul name bpm key group art add','32px 23px minmax(110px,1.7fr) 40px 40px minmax(0,1fr) 84px 32px'],wheel:['bul name bpm prompt add','23px minmax(0,1fr) 40px minmax(0,1.1fr) 32px'],structures:PATTERN,basslines:PATTERN,drums:PATTERN,sounds:PATTERN,
 chords:['play name roman key bpm add','32px minmax(0,1fr) minmax(0,1fr) 36px 40px 32px'],instruments:['play name by year add','32px minmax(0,1.4fr) minmax(0,1fr) 112px 32px'],'':['play bul name bpm key group add','32px 23px minmax(0,1fr) 40px 40px 120px 32px']};
const SMALL={play:'38px',bul:'23px',name:'minmax(0,1fr)',bpm:'36px',add:'38px'};
function list(){
 const q=key(S.q),tab=q?S.scope:S.tab,[cols,widths]=VIEW[tab],names=cols.split(' ');
 const every=results(''),sets=[...Map.groupBy(every,x=>x.g)];if(q||['genres','wheel'].includes(tab))sets.sort((a,b)=>b[1].length-a[1].length);
 S.rows=results();
 $('#tabs').innerHTML=TABS.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${id==tab}">${label}${q?`<small>${S.found.filter(x=>x.tab==id).length}</small>`:''}</button>`).join('');
 $('#clipline').hidden=!q&&tab!='genres';
 $('#groups').innerHTML=`<button class="plain" data-group="" aria-pressed="${!S.group}"><span>All</span><small>${every.length}</small></button>`+sets.map(([g,xs])=>`<button data-group="${esc(g)}" aria-pressed="${S.group==g}">${xs[0].tech&&!q?'':bullet(xs[0])}<span ${xs[0].tech&&!q?'style="padding-left:8px"':''}>${esc(g)}</span><small>${xs.length}</small></button>`).join('');
 const head=names.map(c=>{const [l,s,cl]=COL[c],label=c=='name'?`Name (${S.rows.length})`:l;return s?`<button class="${cl}" data-sort="${s}" aria-pressed="${S.sort==s}">${label}${S.sort==s?ICON.up.replace('"i"',`"i ${S.desc?'dn':''}"`):''}</button>`:`<span class="${cl}">${label}</span>`}).join('');
 const row=x=>`<div class="tr ${x.n==S.cur?'at':''}" data-row="${esc(x.n)}">${names.map(c=>COL[c][3](x)).join('')}</div>`;
 const grouped=!q&&!S.sort&&!['genres','wheel'].includes(tab);
 $('#table').style.cssText=`--cols:${widths};--small:${names.filter(c=>SMALL[c]).map(c=>SMALL[c]).join(' ')}`;
 $('#table').innerHTML=`<div class="tr hd">${head}</div>`+((grouped?[...Map.groupBy(S.rows,x=>x.g)].map(([g,xs])=>`<h3 class="group">${esc(g)}<small>${xs.length}</small></h3>${xs.map(row).join('')}`):S.rows.map(row)).join('')||'<div class="empty">Nothing matches. <button class="link" data-reset>Clear the search and filters</button></div>')}
const playBtn=x=>{const id=x.clip?'':x.tech?.demo||x.tech?.parts&&x.tech.id;return x.clip?`<button class="pl" data-clip="${esc(x.n)}" aria-label="Play ${esc(x.n)}">${ICON.play}</button>`:id?`<button class="pl" data-tech="${id}" aria-label="Play ${esc(techs.get(id).name)}">${ICON.play}</button>`:'<span class="pl off"></span>'};
const addBtn=(x,label)=>{const on=S.blend.includes(x.n);return `<button class="add ${label?'btn':''} ${on?'in':''}" data-toggle="${esc(x.n)}" aria-label="${on?'Remove':'Add'} ${esc(x.n)}" ${label?'data-label':''} ${on?`style="--c:${colour(x.n)}"`:''}>${on?ICON.check:ICON.add}${label?`<span>${on?'In the blend':'Add to blend'}</span>`:''}</button>`};

/* ---------- the blend ---------- */
// one item from each in turn, skip repeats; only the first tempo and the first key stay, so the blend does not ask for two
function weave(){
 const taken=new Set(),seen=new Set(),o=[];
 const lists=S.blend.map(n=>({n,v:items(byName.get(n).p).filter(t=>{const kind=/\bbpm\b/i.test(t)?'tempo':/^[A-G](#|♯|b|♭| sharp| flat)? (major|minor)$/i.test(t)?'key':'';if(!kind)return true;if(taken.has(kind))return false;taken.add(kind);return true})}));
 for(let i=0;i<Math.max(0,...lists.map(l=>l.v.length));i++)for(const l of lists){const t=l.v[i];if(!t||seen.has(key(t)))continue;seen.add(key(t));o.push({t,n:l.n})}
 return o}
function drawBlend(){
 const w=weave(),size=w.map(o=>o.t).join(', ').length,over=size>MAX;
 $('#blend').innerHTML=`<div class="stops">${S.blend.map((n,i)=>`<span class="stop" style="--c:${colour(n)}"><button class="link" data-open="${esc(n)}">${esc(n)}</button><button data-move="${i},-1" aria-label="Move ${esc(n)} earlier" ${i?'':'disabled'}>${ICON.left}</button><button data-move="${i},1" aria-label="Move ${esc(n)} later" ${i<S.blend.length-1?'':'disabled'}>${ICON.right}</button><button data-toggle="${esc(n)}" aria-label="Remove ${esc(n)}">${ICON.x}</button></span>`).join('')}</div>
 <p class="words" tabindex="0">${w.length?w.map(o=>`<u style="--c:${colour(o.n)}">${esc(o.t)}</u>`).join(', '):'Add genres, chords, drums or instruments. Their words interleave here as one Suno prompt.'}</p>
 <div class="acts"><span class="size ${over?'over':''}">${size} of 1,000${over?'. Remove one to fit Suno’s limit.':''}</span>${S.blend.length?'<button class="link" data-clear>Clear</button>':''}<button class="ib" data-tall aria-label="Show the whole prompt" title="Show the whole prompt">${ICON.up}</button><button class="btn main" data-copy ${w.length?'':'disabled'}>Copy prompt</button></div>`}
async function copy(b){
 try{await navigator.clipboard.writeText(weave().map(o=>o.t).join(', '));b.textContent='Copied'}
 catch{document.body.classList.add('tall');getSelection().selectAllChildren($('.words'));b.textContent='Selected. Press Ctrl+C'}
 setTimeout(()=>b.isConnected&&(b.textContent='Copy prompt'),1800)}

/* ---------- the entry ---------- */
const link=(n,label=n)=>`<button class="link" data-open="${esc(n)}">${esc(label)}</button>`,out=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
// a genre name opens its full entry when there is one, and the prompts that name it otherwise
const genre=t=>{const n=fullByKey.get(key(t));return n?link(n,t):`<button class="link" data-tag="${esc(t)}">${esc(t)}</button>`};
const side=a=>a.length?a.map(genre).join(', '):'<em>None listed in the source</em>',line=(from,to)=>`<dl class="kv"><dt>Came from</dt><dd>${side(from)}</dd><dt>Led to, or includes</dt><dd>${side(to)}</dd></dl>`;
const kv=rows=>`<dl class="kv">${rows.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${v}</dd>`).join('')}</dl>`,flow=a=>`<p class="flow">${a.join('')}</p>`,note=t=>`<p class="note">${t}</p>`,bullets=a=>`<ul class="list">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const clipText=c=>`${out(c.licenseUrl,c.license)}. Source: ${out(c.source,c.itemTitle)}. ${c.licenseNote?esc(c.licenseNote)+' ':''}${esc(c.evidence)} ${c.tempoEstimate?`A script estimated ${c.tempoEstimate} BPM. `:''}Nobody has checked this clip by ear.`;
const kitRow=(x,text)=>`<div class="kit">${playBtn(x)}<span>${link(x.n)}${text?`<small>${esc(text)}</small>`:''}</span><span class="pre" style="--l:${mark(x)[1]}">${x.tab=='instruments'?'':thumb(x)}</span>${addBtn(x)}</div>`;
const about=t=>t.harmony?t.harmony.list.map(c=>c[0]).join(' '):t.tab=='instruments'?t.year:t.bpm+' BPM';

const KIT=['chords','basslines','drums','sounds','structures','instruments'],common={};
/** The techniques of a section that a family names most, for a genre that has few of its own. A pattern more than 15% off its tempo stays out. */
const staples=(family,tab)=>(common[family+tab]??=[...Map.groupBy(D.entries.filter(e=>e.family==family).flatMap(e=>e.techniques),i=>i)].filter(([i,uses])=>techs.get(i).tab==tab&&uses.length>1).sort((a,b)=>b[1].length-a[1].length).map(x=>techs.get(x[0])));
function toolkit(e){
 return KIT.map(tab=>{
  const own=e.techniques.map(i=>techs.get(i)).filter(t=>t.tab==tab),bpm=bpmOf(e.prompt),more=own.length>1?[]:staples(e.family,tab).filter(t=>!own.includes(t)&&(!t.bpm||!bpm||Math.abs(t.bpm/bpm-1)<=.15)).slice(0,3-own.length),rows=a=>a.map(t=>kitRow(byName.get(t.name),about(t))).join('');
  return own.length||more.length?`<h4>${TAB[tab][1]}</h4>${rows(own)}${more.length?`${note(`Common in ${esc(e.family)}`)}${rows(more)}`:''}`:''}).join('')}

/** The sections of an entry: [heading, html]. A source gets its number at its first use. */
function parts(x){
 const ids=[],cite=s=>{const ss=[].concat(s||[]);return ss.length?`<cite>${ss.map(s=>{if(!ids.includes(s))ids.push(s);return `<a href="${esc(D.sources[s].url)}" target="_blank" rel="noopener" title="${esc(D.sources[s].title)}">${ids.indexOf(s)+1}</a>`}).join('')}</cite>`:''};
 const r=x.full?genreParts(x.full,cite):x.tech?techParts(x.tech,cite):wheelParts(x);
 if(ids.length)r.push(['Sources',`<ol>${ids.map(s=>`<li>${out(D.sources[s].url,D.sources[s].title)}</li>`).join('')}</ol>`]);
 return r}
function genreParts(e,cite){
 const facts=(a,bare='')=>a.map(([t,s])=>`<p>${esc(t)}${s.length?cite(s):bare}</p>`).join(''),template=' <span class="note">Producer template, not sourced.</span>';
 const onWheel=D.wheel.filter(w=>items(w.p).some(t=>fullByKey.get(key(t))==e.name));
 return [['About',facts(e.definition)+facts(e.origin)],
  ['Sound',kv([['Tempo',facts(e.tempo)],['Groove',facts(e.groove,template)],['Palette',facts(e.palette,template)]])],
  ['Toolkit',toolkit(e)],
  ['Structure',`<ol class="form">${e.structure.map(([n,b,w])=>`<li style="--b:${b}"><i></i><b>${esc(n)}</b><span>${b} bars</span><p>${esc(w)}</p></li>`).join('')}</ol>${note(esc(e.structureNote))}`],
  ['Reference tracks',bullets(e.references.map(t=>`<b>${out(t.url,`${t.artist}: ${t.title}`)}</b>${t.year?`, ${t.year}`:''}${t.origin?' <span class="tag">Landmark</span>':''}<br>${esc(t.why)}${cite(t.cite)}`))+note(`Copyrighted records, linked and not copied. No source gives a timestamp, so each link opens at the start. ${esc(e.refNote||'')}`)],
  ['Lineage',line(e.from,e.to)+note(`Source${cite(e.lineageCite)}`)],
  ...(onWheel.length?[['On Suno’s wheel',flow(onWheel.map(w=>link(w.n)))]]:[]),
  ...(e.clip||e.clipNote?[['About the clip',(e.clip?note(`${esc(clips.get(e.clip).title)} by ${esc(clips.get(e.clip).artist)}${clips.get(e.clip).year?`, ${clips.get(e.clip).year}`:''}. ${clipText(clips.get(e.clip))}`):'')+(e.clipNote?note(esc(e.clipNote)):'')]]:[])]}

const STAT={real:'Real genre',coin:'Suno coinage',unsure:'Unverified'},alias=new Map(Object.entries(D.mock.genres).flatMap(([k,g])=>[k,...g.also].map(a=>[key(a),k])));
// lineage of a real genre that a wheel prompt names, summarised from Wikipedia
const lineage=k=>{const g=D.mock.genres[k];return `<p>${esc(g.def)}</p><p>${esc(g.when)}</p>${line(g.from,g.to)}${note(`Source: ${out(`https://en.wikipedia.org/wiki/${encodeURIComponent(g.page.replace(/ /g,'_'))}`,'Wikipedia')}`)}`};
function wheelParts(x){
 const mine=new Set(items(x.p).map(key)),near=all.filter(o=>o.u&&o!=x).map(o=>[items(o.p).filter(t=>mine.has(key(t))).length+(o.g==x.g?.1:0),o]).filter(a=>a[0]>=1).sort((a,b)=>b[0]-a[0]).slice(0,10);
 const m=D.mock.notes[x.n],s=D.soundNotes[x.n],named=[...new Set(items(x.p).map(t=>alias.get(key(t))).filter(Boolean))],reading=note('Claude’s reading of the prompt, not a sourced fact.');
 return [['Listen on Suno',flow(x.u.map((u,i)=>out(`https://suno.com/song/${u}`,`Sample ${i+1}`)))],
  ...(m||s?[['How it sounds',`<p><b>${m?STAT[m.status]:STAT.coin}.</b> ${m?esc(m.why):'No source in the genre inventory uses this name.'}</p>${m?kv([['Overall','sound'],['Tempo','bpm'],['Groove','groove'],['Sounds','kit'],['Mood','mood'],['Try it with','with']].map(([l,k])=>[l,esc(m[k])])):`<p>${esc(s)}</p>`}${reading}`]]:[]),
  ['Words in the prompt',flow(items(x.p).map(genre))],...named.map(k=>[k,lineage(k)]),...(near.length?[['Shares words with',flow(near.map(a=>link(a[1].n)))]]:[])]}

/* ---------- a technique ---------- */
// the values of the voices fill the recipe, so the text and the player cannot differ
const fill=(t,s)=>s.replace(/\{(\w+)(?:\.(\w+))?\}/g,(m,a,b)=>b?t.voices[a][b]:a=='accent'?ACCENT:t[a]);
/** A progression in the chosen key: every part but the drums moves by the shorter way. */
function tuned(t){
 if(!t.harmony||S.key==null)return t;
 const by=((S.key-t.harmony.key%12+18)%12)-6;
 return {...t,harmony:{...t.harmony,key:t.harmony.key+by},parts:Object.fromEntries(Object.entries(t.parts).map(([n,notes])=>[n,DRUMS[n]?notes:notes.map(([s,d,p,v])=>[s,d,p+by,v])]))}}
const drawing=(steps,left,w,W,H,label,body)=>`<div class="roll" data-steps="${steps}" data-left="${left}" data-w="${w}"><svg width="${W}" height="${H}" role="img" aria-label="${esc(label)}">${body}<line class="head" y1="0" y2="${H}" visibility="hidden"/></svg></div>`;
// the width in px that a drawing has next to its labels
const room=()=>Math.max(280,Math.min(740,$('#entry').clientWidth-(innerWidth>900?106:86)));
/** A grid for one part, with a lane per pitch. Louder notes are more solid, and a bar that runs into the next one is a slide. */
function rollView(name,notes,steps){
 const drum=DRUMS[name],pitches=[...new Set(notes.map(n=>n[2]))].sort((a,b)=>b-a),left=52,w=Math.max(4.5,Math.min(30,room()/steps)),h=drum?17:14,W=left+steps*w,H=pitches.length*h;
 let s='';for(let i=0;i<=steps;i+=steps>64?16:4)s+=`<line x1="${left+i*w}" x2="${left+i*w}" y1="0" y2="${H}" opacity="${i%16?.25:.7}"/>`;
 pitches.forEach((p,i)=>s+=`<text x="0" y="${i*h+h/2+4}">${drum?i?'':esc(name):pitchName(p)}</text>`);
 for(const [start,dur,p,vel] of notes)s+=`<rect x="${left+start*w+1}" y="${pitches.indexOf(p)*h+1.5}" width="${Math.max(dur*w-2,2)}" height="${h-3}" rx="2" opacity="${(.3+.7*(vel/127)**2).toFixed(2)}"><title>${drum?esc(name):pitchName(p)}, step ${start+1}, velocity ${vel}</title></rect>`;
 return drawing(steps,left,w,W,H,`${name}: ${notes.length} notes`,s)}
/** The arrangement to scale: a lane per part. A click on a section plays from there. */
function formView(t){
 const names=Object.keys(t.parts),bars=notesOf(t).bars,left=52,w=Math.max(1.5,room()/bars),h=15,top=18,H=top+names.length*h;let at=0,s='';
 names.forEach((n,i)=>s+=`<text x="0" y="${top+i*h+11}">${esc(n)}</text>`);
 for(const [name,len,on] of t.sections){
  const x=left+at*w,W=len*w;s+=`<line x1="${x}" x2="${x}" y1="0" y2="${H}" opacity=".5"/>`+(W>name.length*6.2+6?`<text x="${x+4}" y="12">${esc(name)}</text>`:'');
  for(const n of on)s+=`<rect x="${x+1}" y="${top+names.indexOf(n)*h+1.5}" width="${W-2}" height="${h-3}" rx="2" opacity=".85"/>`;
  s+=`<rect class="hitbox" data-from="${at}" x="${x}" y="0" width="${W}" height="${H}"><title>${esc(name)}, bars ${at+1} to ${at+len}</title></rect>`;at+=len}
 return drawing(bars*16,left,w/16,left+bars*w,H,`Arrangement, ${bars} bars`,s)}
function harmonyView(t){
 const {key:k,mode,list}=t.harmony,names=spell(k%12,mode);
 return `<ol class="harm form">${list.map(([roman,at,suffix,b])=>`<li style="--b:${b}"><b>${names[(k+at)%12]}${esc(suffix)}</b><span>${esc(roman)}${b==1?'':`, ${b} bars`}</span></li>`).join('')}</ol>
 <div class="keys" role="group" aria-label="Key">${Array.from({length:12},(_,i)=>`<button data-key="${i}" aria-pressed="${i==k%12}">${spell(i,mode)[i]}${mode=='minor'?'m':''}</button>`).join('')}</div>`}
function techParts(t,cite){
 const genres=usedIn(t),demo=techs.get(t.demo),r=[];
 if(t.parts){
  const v=tuned(t),names=Object.keys(v.parts),loop=n=>Math.ceil(Math.max(...v.parts[n].map(x=>x[0]+x[1]))/16)*16;
  if(t.harmony)r.push(['Chords',harmonyView(v)]);
  let at=0;
  if(t.sections)r.push(['Arrangement',formView(t)+note('Click a section to play from it.')+kv(t.sections.map(([n,len,on])=>{const from=at;at+=len;return [n,`<button class="link" data-from="${from}">Bars ${from+1} to ${at}</button> ${esc(on.join(', '))}`]}))]);
  r.push([t.sections?'Loops':'Pattern',names.map(n=>rollView(n,v.parts[n],t.sections?loop(n):t.bars*16)).join('')])}
 if(demo)r.push(['Hear the sound',kitRow(byName.get(demo.name),demo.summary)]);
 const facts=['Background',bullets(t.facts.map(([f,s])=>esc(f)+cite(s)))],recipe=[t.parts?'Recipe':'Get the sound',kv(t.recipe.map(([l,v])=>[l,esc(fill(t,v))]))];
 r.push(...(t.parts?[recipe,facts]:[facts,recipe]));
 if(t.heard?.length)r.push(['On record',bullets(t.heard.map(([a,n,s])=>`${esc(a)}: <b>${esc(n)}</b>${cite(s)}`))]);
 if(genres.length)r.push(['Used in',flow(genres.map(e=>link(e.name)))]);
 const near=t.similar.length?t.similar.map(([id,why])=>[techs.get(id),why]):D.techniques.filter(o=>o.tab==t.tab&&o.kind==t.kind&&o!=t).map(o=>[o,o.year]);
 if(near.length)r.push(['Similar',near.map(([o,why])=>kitRow(byName.get(o.name),why||about(o))).join('')]);
 const heard=[...new Map(genres.filter(e=>e.clip).map(e=>[e.clip,e])).values()].slice(0,4);
 if(heard.length)r.push(['Clips of these genres',note('Nobody has listened for the technique yet, so no timestamp is marked.')+heard.map(e=>kitRow(byName.get(e.name),`${clips.get(e.clip).title} by ${clips.get(e.clip).artist}`)).join('')]);
 return r}

const secs=r=>`<nav class="toc" aria-label="In this entry">${r.map(([h],i)=>`<button data-jump="${i}">${esc(h)}</button>`).join('')}</nav>${r.map(([h,b],i)=>`<section class="sec" id="s${i}"><h3>${esc(h)}</h3>${b}</section>`).join('')}`,back=`<button class="back" data-back>${ICON.left}List</button>`;
function drawEntry(x){
 const e=x.full,t=x.tech,[,l]=mark(x),kind=t?`${TAB[x.tab][1]}: ${x.g}`:x.u?`${x.g}, from Suno’s wheel`:x.g;
 $('#entry').style.setProperty('--l',l);
 $('#entry').innerHTML=`${back}<h2>${esc(x.n)}</h2><p class="sub">${x.bpm||x.k?`<b>${[x.bpm?`${x.bpm} BPM`:'',x.k].filter(Boolean).join(', ')}</b> `:''}${t?.by?`<b>${esc(t.by)}, ${esc(t.year)}</b> `:t?.year?`<b>${esc(t.year)}</b> `:''}${esc(kind)}${e?.synonyms.length?`. Also written ${e.synonyms.map(esc).join(', ')}`:''}</p>${t?.summary?`<p class="prompt">${esc(t.summary)}</p>`:''}
 <p class="prompt">${esc(x.p)}${x.u?'':` <span class="tag">${(e||t).tested?'Tested':'Untested'} ${e?'prompt':'prompt words'}</span>`}</p>
 <div class="acts">${x.clip?`<button class="btn main" data-clip="${esc(x.n)}" data-label>${ICON.play}<span>Play clip</span></button>`:t?.parts?`<button class="btn main" data-tech="${t.id}" data-label>${ICON.play}<span>Play pattern</span></button>`:''}${addBtn(x,1)}${t?.parts?`<button class="btn" data-midi="${t.id}">${ICON.down}Download MIDI</button>`:''}</div>
 ${secs(parts(x))}`}
function drawTag(t){
 const on=D.wheel.filter(w=>items(w.p).some(i=>key(i)==key(t))),k=alias.get(key(t));
 $('#entry').innerHTML=`${back}<h2>${esc(k||t)}</h2>${secs([...(k?[['Lineage',lineage(k)]]:[['About',`<p>No page for “${esc(t)}” yet. It may be a genre, an instrument or a production term.</p>`]]),['On Suno’s wheel',`${note(`${on.length} ${on.length==1?'genre uses':'genres use'} it in the prompt.`)}${flow(on.map(w=>link(w.n)))}`]])}`}

/* ---------- the player ---------- */
const audio=new Audio(),CLIPS='clips/',P={n:'',id:'',tech:null,last:null};audio.preload='none';
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`,sounding=n=>P.n==n&&!audio.paused;
function playClip(n){
 const x=byName.get(n);stopTech();P.last=null;
 if(P.id!=x.clip){P.id=x.clip;audio.src=CLIPS+encodeURIComponent(clips.get(x.clip).file)}
 const same=P.n==n;P.n=n;audio.paused||!same?audio.play().catch(e=>{if(e.name!='AbortError'){P.fail=n;drawPlayer()}}):audio.pause();P.fail='';drawPlayer()}
function stopTech(){P.tech?.stop();P.tech=null}
/** Plays a technique from a bar. Without a bar the button is a switch. */
function playTech(id,from){
 const was=P.tech?.id;stopTech();audio.pause();
 if(from==null&&was==id)return drawPlayer();
 const t=tuned(techs.get(id));P.last=t;
 P.tech=Object.assign(play(t,from||0,!t.sections,()=>{P.tech=null;drawPlayer()}),{id,steps:notesOf(t).bars*16});drawPlayer();
 const frame=()=>{if(P.tech?.id!=id)return;cursor();requestAnimationFrame(frame)};frame()}
function drawPlayer(){
 // what sounds, else the open entry
 const last=P.tech&&P.last,x=byName.get(last?last.name:!audio.paused&&P.n||S.cur)||byName.get('Acid house'),t=last||!x.clip&&(x.tech?.parts?x.tech:techs.get(x.tech?.demo)),c=!t&&clips.get(x.clip),shown=t?byName.get(t.name):x;
 const live=t?P.tech?.id==t.id:sounding(x.n);
 $('#deck').style.setProperty('--l',mark(shown)[1]);
 $('#deck').innerHTML=`${t||c?`<button class="pl" ${t?`data-tech="${t.id}"`:`data-clip="${esc(x.n)}"`} aria-label="${live?'Stop':'Play'} ${esc(shown.n)}">${live?ICON.pause:ICON.play}</button>`:'<span class="pl off"></span>'}<div class="who">${link(shown.n)}<span>${P.fail==x.n?'The clip did not load. Check that its file is in clips/.':c?`${esc(c.title)} by ${esc(c.artist)}`:t?`${esc(t.kind)}, ${t.bpm} BPM`:'No clip for this one'}</span></div>
 ${t?seekBar(`data-pattern="${t.id}"`,'Position in the pattern',mini(t,128)):c?seekBar(`data-seek="${x.clip}"`,'Position in the clip',wave(x.clip)):'<span></span>'}<time></time><div class="tools"><button class="ib" data-wide aria-label="Show or hide the list" title="Show or hide the list">${ICON.wide}</button><button class="ib" data-theme aria-label="Light or dark" title="Light or dark">${ICON.sun}</button></div>`;
 for(const b of $$('[data-clip],[data-tech]')){const {clip,tech,label}=b.dataset,on=clip?sounding(clip):P.tech?.id==tech;b.classList.toggle('live',on);$('.i',b).outerHTML=on?ICON.pause:ICON.play;if(label!=null)$('span',b).textContent=(on?clip?'Pause ':'Stop ':'Play ')+(clip?'clip':'pattern')}
 cursor()}
function cursor(){
 const total=audio.duration||long(P.id)||1,done=audio.currentTime/total,at=P.tech?P.tech.position():null,set=(s,f)=>{s.style.setProperty('--p',f);s.setAttribute('aria-valuenow',Math.round(f*100))};
 for(const s of $$('[data-seek]'))set(s,s.dataset.seek==P.id?done:0);
 // the thumbnail of the player shows at most 8 bars, or the whole of a form
 for(const s of $$('[data-pattern]')){const t=techs.get(s.dataset.pattern),steps=t.sections?P.tech?.steps||1:Math.min(128,t.bars*16);set(s,at==null?0:Math.min(1,at/steps))}
 const time=$('#deck time'),clip=$('#deck [data-seek]')?.dataset.seek;
 time.textContent=clip?clip==P.id?`${clock(audio.currentTime)} / ${clock(total)}`:clock(long(clip)):at==null?'':`Bar ${Math.floor(at/16)+1} of ${P.tech.steps/16}`;
 const mine=at!=null&&byName.get(S.cur)?.tech?.id==P.tech.id;
 for(const r of $$('#entry .roll')){const head=$('.head',r),{left,w,steps}=r.dataset;head.setAttribute('visibility',mine?'visible':'hidden');if(mine){const x=+left+at%steps*w;head.setAttribute('x1',x);head.setAttribute('x2',x)}}
 let bar=0;const h=byName.get(S.cur)?.tech?.harmony;if(h)$$('.harm li').forEach((li,i)=>{const from=bar;bar+=h.list[i][3];li.classList.toggle('now',mine&&at/16>=from&&at/16<bar)})}
function seek(s,f){
 f=Math.max(0,Math.min(.999,f));
 if(s.dataset.pattern){const t=techs.get(s.dataset.pattern);return playTech(t.id,Math.floor(f*(t.sections?notesOf(t).bars:Math.min(8,t.bars))))}
 const id=s.dataset.seek;if(P.id!=id||audio.paused)playClip((all.find(x=>x.clip==id&&x.n==S.cur)||all.find(x=>x.clip==id)).n);
 const go=()=>{audio.currentTime=f*(audio.duration||long(id));cursor()};audio.readyState?go():audio.addEventListener('loadedmetadata',go,{once:true})}
audio.ontimeupdate=cursor;audio.onplay=audio.onpause=audio.onended=drawPlayer;audio.onerror=()=>{P.fail=P.n;drawPlayer()};

function download(t){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([midiFile(tuned(t))],{type:'audio/midi'}));a.download=t.id+'.mid';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ---------- moving around ---------- */
const refresh=()=>{list();drawPlayer()},home=()=>$('#table .at')?.scrollIntoView({block:'nearest'});
function route(){
 const m=decodeURIComponent(location.hash.slice(1)).match(/^(entry|tag)=(.+)$/),x=m?.[1]=='entry'&&byName.get(m[2]);
 document.body.classList.toggle('reading',!!m);
 if(m?.[1]=='tag'){S.cur='';drawTag(m[2])}
 else{
  if(x)S.cur=x.n;const item=byName.get(S.cur)||byName.get('Acid house');S.cur=item.n;drawEntry(item);
  if(!S.rows.includes(item)){S.q=$('#q').value='';S.scope=S.group=S.sort='';S.tab=item.tab;S.rows=results();if(!S.rows.includes(item))reset();list()}}
 for(const r of $$('#table [data-row]'))r.classList.toggle('at',r.dataset.row==S.cur);
 $('#entry').scrollTop=0;home();drawPlayer()}
function open(n,replace){const h='#entry='+encodeURIComponent(n);if(location.hash==h)return route();if(replace){history.replaceState(null,'',h);route()}else location.hash=h}
function reset(){S.q=S.scope=S.group=S.sort='';S.lo=S.hi=0;S.heard=false;for(const i of ['q','lo','hi'])$('#'+i).value='';$('#heard').checked=false}
function toggle(n){
 if(S.blend.includes(n)){S.blend=S.blend.filter(b=>b!=n);delete S.hue[n]}else S.blend.push(n);
 blendChanged()}
// the entry stays as it is, so a clip or a pattern plays on
function blendChanged(){for(const b of $$('.add'))b.outerHTML=addBtn(byName.get(b.dataset.toggle),b.dataset.label!=null);drawBlend()}

document.addEventListener('click',e=>{
 const s=e.target.closest('.seek');if(s){const r=s.getBoundingClientRect();return seek(s,(e.clientX-r.left)/r.width)}
 const b=e.target.closest('button,[data-row],.hitbox');if(!b)return;const d=b.dataset;
 if(d.clip)playClip(d.clip);else if(d.tech)playTech(d.tech);else if(d.toggle)toggle(d.toggle);
 else if(d.open)open(d.open);else if(d.row)open(d.row);else if(d.tag)location.hash='tag='+encodeURIComponent(d.tag);
 else if(d.from)playTech(byName.get(S.cur).tech.id,+d.from);
 else if(d.key){S.key=+d.key;const t=byName.get(S.cur).tech,at=P.tech?.id==t.id?Math.floor(P.tech.position()/16):null,y=$('#entry').scrollTop;drawEntry(byName.get(S.cur));$('#entry').scrollTop=y;at==null?drawPlayer():playTech(t.id,at);$(`[data-key="${d.key}"]`).focus()}
 else if(d.midi)download(techs.get(d.midi));
 else if(d.jump)$('#s'+d.jump).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 else if('group' in d){S.group=d.group;refresh();$('#table').scrollTop=0}
 // in a search a section narrows the matches, and a second click shows all of them again
 else if(d.tab){S.group=S.sort='';if(S.q)S.scope=S.scope==d.tab?'':d.tab;else S.tab=d.tab;refresh();$('#table').scrollTop=0;if(document.body.classList.contains('reading')&&innerWidth<=900)location.hash=''}
 else if(d.sort){S.desc=S.sort==d.sort&&!S.desc;S.sort=d.sort;refresh()}
 else if(d.move){const [i,by]=d.move.split(',').map(Number);[S.blend[i],S.blend[i+by]]=[S.blend[i+by],S.blend[i]];drawBlend()}
 else if('theme' in d){const t=document.documentElement.dataset.theme=='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.theme=t}catch{}}
 else if('wide' in d)document.body.classList.toggle('wide');else if('tall' in d)document.body.classList.toggle('tall');
 else if('back' in d)location.hash='';else if('clear' in d){S.blend=[];S.hue={};blendChanged()}
 else if('reset' in d){reset();refresh()}else if('copy' in d)copy(b)});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target.matches('input')){if(e.key=='Escape')e.target.blur();return}
 const s=e.target.closest?.('.seek'),by={ArrowLeft:-.05,ArrowRight:.05}[e.key];
 if(s&&by){e.preventDefault();return seek(s,+s.getAttribute('aria-valuenow')/100+by)}
 const at=S.rows.findIndex(x=>x.n==S.cur),step=n=>{const x=S.rows[Math.max(0,Math.min(S.rows.length-1,at+n))];if(x){e.preventDefault();open(x.n,true)}};
 if(e.key=='/'){e.preventDefault();$('#q').focus()}else if(e.key=='ArrowDown')step(1);else if(e.key=='ArrowUp')step(-1);
 else if(e.key=='a'&&S.cur)toggle(S.cur);
 else if(e.key==' '&&!e.target.matches('button,a')){e.preventDefault();$('#deck .pl').click()}});
$('#q').oninput=e=>{S.q=e.target.value;S.scope=S.group='';refresh();$('#table').scrollTop=0};
for(const k of ['lo','hi'])$('#'+k).oninput=e=>{S[k]=+e.target.value||0;refresh()};
$('#heard').onchange=e=>{S.heard=e.target.checked;refresh()};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{try{if(localStorage.theme)return}catch{}document.documentElement.dataset.theme=e.matches?'dark':'light'});
addEventListener('hashchange',route);
drawBlend();list();route();
