// Shared by the mock screens: the data model, the drawings, the player and the blend. It grows build/app.js; the parts marked "new" are what the plan adds.
// Short forms: e is a full entry, t a technique, x a thing with a list row (a genre, a technique, a wheel genre, a concept or a scene).
const CLIPS='../../../site/clips/'; // the one place that says where the clips are
const MAX=1000,HUES=['#ffcb6b','#82aaff','#c3e88d','#f78c6c','#c792ea','#89ddff'];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),key=s=>s.trim().toLowerCase(),items=p=>p.split(',').map(s=>s.trim()).filter(Boolean);
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage['ref-'+k]||'null');localStorage['ref-'+k]=JSON.stringify(v)}catch{}return null};

// a section: [id, label, two letters, colour]; a true fifth part opens a group
const TABS=[['genres','Genres','Ge','#ff9cda'],['wheel','Suno wheel','Su','#a9afd1'],['drums','Drums','Dr','#f78c6c',1],['basslines','Basslines','Ba','#c792ea'],['chords','Chords','Ch','#82aaff'],['structures','Structures','St','#c3e88d'],['sounds','Sounds','So','#89ddff',1],['instruments','Instruments','In','#ffcb6b'],['concepts','Concepts','Co','#5fe0c7',1],['scenes','Scenes','Sc','#e8907a']];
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
const pcOf=k=>{const i=NOTE.indexOf(k.replace('m','')),j=FLAT.indexOf(k.replace('m',''));return i<0?j:i};

/* ---------- new: facts that the page derives from the data it has ---------- */
// the first year or decade that the origin text names; a script reads it and nobody has checked it
const yearOf=s=>{const m=s.match(/\b(early|mid|middle|late)?[- ]?(?:to[- ](?:early|mid|late)[- ])?(1[89]\d\d|20[0-2]\d)(s)?\b/i);return m?+m[2]+(m[3]?{early:1,mid:5,middle:5,late:8}[(m[1]||'').toLowerCase()]??3:0):0};
// a tempo range, only from a fact that names its source
const rangeOf=e=>{for(const [t,s] of e.tempo){const m=s.length&&!/^no source/i.test(t)&&t.match(/(\d{2,3})\s*(?:to|-|–|and)\s*(\d{2,3})\s*BPM/i);if(m)return [+m[1],+m[2]]}return null};
const isBeat=t=>t.tab=='drums'&&!['Fills','Rolls and builds'].includes(t.kind);
/** The feel of a beat, read from its first bar. */
function feelOf(t){
 const bar=n=>(t.parts[n]||[]).filter(x=>x[0]<16).map(x=>Math.floor(x[0])),kick=bar('kick'),back=[...bar('snare'),...bar('clap')];
 return [0,4,8,12].every(i=>kick.includes(i))?'Four-on-the-floor':back.includes(8)&&!back.includes(4)&&!back.includes(12)?'Half-time':'Broken beat'}
const FIELDS=['definition','origin','tempo','groove','palette'];
// sourced: a fact names its source. silent: the text says that no source covers it. template: written for this reference.
const evidence=e=>FIELDS.map(k=>[k,e[k].some(f=>f[1].length&&!/^no source/i.test(f[0]))?'sourced':e[k].some(f=>/no source/i.test(f[0]))?'silent':'template']);
const common={};
/** The techniques of a section that a family names most, for a genre that has few of its own. */
const staples=(family,tab)=>(common[family+tab]??=[...Map.groupBy(D.entries.filter(e=>e.family==family).flatMap(e=>e.techniques),i=>i)].filter(([i,uses])=>techs.get(i).tab==tab&&uses.length>1).sort((a,b)=>b[1].length-a[1].length).map(x=>techs.get(x[0])));
const fits=(t,bpm)=>!t.bpm||!bpm||Math.abs(t.bpm/bpm-1)<=.15;
/** The patterns a genre offers for one layer: its own first, then those common in its family at a tempo within 15%. */
function offers(x,tab){
 const own=x.full.techniques.map(i=>techs.get(i)).filter(t=>t.tab==tab&&t.parts&&(tab!='drums'||isBeat(t)));
 return [...own.map(t=>[t,true]),...staples(x.g,tab).filter(t=>!own.includes(t)&&fits(t,x.bpm)&&(tab!='drums'||isBeat(t))).slice(0,4).map(t=>[t,false])]}

// every thing that has a list row and can join the blend, by name; g is its family or its kind
const all=[
 ...D.entries.map(e=>({n:e.name,tab:'genres',p:e.prompt,g:e.family,full:e,clip:e.clip,bpm:bpmOf(e.prompt),k:keyOf(e.prompt),
  hay:[e.name,...e.synonyms,e.family,e.prompt,...e.from,...e.to,...FIELDS.flatMap(k=>e[k].map(x=>x[0])),...e.references.map(r=>r.artist+' '+r.title),...e.techniques.map(i=>techs.get(i).name)]})),
 ...D.techniques.map(t=>({n:t.name,tab:t.tab,p:t.words,g:t.kind,tech:t,bpm:t.bpm||0,k:t.harmony?NOTE[t.harmony.key%12]+(t.harmony.mode=='minor'?'m':''):'',
  hay:[t.name,t.summary,t.words,t.kind,t.by||'',t.year||'',...t.facts.map(x=>x[0]),...t.recipe.flat(),...(t.heard||[]).flatMap(h=>h.slice(0,2)),...usedIn(t).map(e=>e.name)]})),
 ...D.wheel.map(w=>({n:w.n,tab:'wheel',p:w.p,g:w.f,u:w.u,bpm:bpmOf(w.p),k:keyOf(w.p),hay:[w.n,w.p,w.f,D.soundNotes[w.n]||'',...Object.values(D.mock.notes[w.n]||{})]})),
 ...X.concepts.map(c=>({n:c.name,tab:'concepts',p:c.words,g:c.kind,concept:c,bpm:0,k:'',hay:[c.name,c.kind,c.summary,c.words,...c.facts.map(f=>f[0])]})),
 ...X.scenes.map(c=>({n:c.name,tab:'scenes',p:'',g:c.kind,scene:c,bpm:0,k:'',hay:[c.name,c.place,c.summary,...c.genres,...c.events.map(f=>f[1]),...c.people.map(f=>f[0]+' '+f[1])]}))];
for(const x of all)x.hay=x.hay.join(' ').toLowerCase();
const byName=new Map(all.map(x=>[x.n,x])),fullByKey=new Map(D.entries.flatMap(e=>[e.name,...e.synonyms].map(n=>[key(n),e.name])));
const genres=all.filter(x=>x.full),kidsOf=new Map();
for(const x of genres){
 const e=x.full,beat=offers(x,'drums')[0];
 Object.assign(x,{range:rangeOf(e),year:yearOf(e.origin.map(f=>f[0]).join(' ')),beat:beat?.[0],lent:beat&&!beat[1],feel:beat?feelOf(beat[0]):'',
  parents:[...new Set(e.from.map(n=>fullByKey.get(key(n))||n))].filter(n=>n!=x.n)});
 for(const p of x.parents)if(byName.has(p))(kidsOf.get(p)||kidsOf.set(p,new Set).get(p)).add(x.n)}
// what a genre led to: the genres its own source lists, and each genre that names it as a parent
for(const x of genres)x.kids=[...new Set([...x.full.to.map(n=>fullByKey.get(key(n))||n),...(kidsOf.get(x.n)||[])])].filter(n=>n!=x.n);
const mark=x=>x.full||x.u?FAMS[x.g]:TAB[x.tab].slice(2),bullet=x=>`<span class="bul" style="--l:${mark(x)[1]}" aria-hidden="true">${mark(x)[0]}</span>`;
const era=y=>y?`${Math.floor(y/10)*10}s`:'';

const S={tab:'genres',scope:'',q:'',group:'',lo:0,hi:0,heard:false,feel:'',era:'',sort:'',desc:false,cur:'Acid house',lens:'sound',key:null,blend:(store('blend')||['Acid house','303 acid line']).filter(n=>byName.has(n)),hue:{},rows:[]};
const colour=n=>S.hue[n]??=HUES.find(h=>!S.blend.some(b=>S.hue[b]==h))||HUES[S.blend.indexOf(n)%HUES.length];

// icons: one 20 px set, 1.75 stroke
const I=d=>`<svg class="i" viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const ICON={play:I('<path d="M6 4.2v11.6L15.6 10z" fill="currentColor"/>'),pause:I('<path d="M6 4.5h2.8v11H6zM11.2 4.5H14v11h-2.8z" fill="currentColor" stroke="none"/>'),add:I('<path d="M10 4v12M4 10h12"/>'),x:I('<path d="M5 5l10 10M15 5L5 15"/>'),check:I('<path d="M4 10.5l4 4 8-9"/>'),left:I('<path d="M12 4l-6 6 6 6"/>'),right:I('<path d="M8 4l6 6-6 6"/>'),
 sun:I('<circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>'),wide:I('<path d="M3 4h14v12H3zM8 4v12"/>'),down:I('<path d="M10 3v10M6 9.5l4 4 4-4M4 17h12"/>'),up:I('<path d="M4 12.5L10 7l6 5.5"/>'),
 flow:I('<path d="M10 4v12M5.5 11.5L10 16l4.5-4.5"/>'),pair:I('<path d="M3 4h5.5v12H3zM11.5 4H17v12h-5.5z"/>')};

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
// new: the first bar of a beat as three lanes of sixteen steps
const LANES=[['hat','ohat','shaker','ride'],['snare','clap','rim'],['kick']],prints={};
function fingerprint(t){
 return prints[t.id]??=`<svg class="fp" viewBox="0 0 67 12.6" preserveAspectRatio="none" role="img" aria-label="${esc(feelOf(t))}">${LANES.map((names,row)=>{
  const vel=Array(16).fill(0);for(const n of names)for(const [s,,,v] of t.parts[n]||[])if(s<16)vel[Math.floor(s)]=Math.max(vel[Math.floor(s)],v);
  return vel.map((v,i)=>`<rect x="${i*4+(i>>2)}" y="${row*4.5}" width="3.2" height="3.6" rx=".7" ${v?v<70?'class="ghost"':'':'class="rest"'}/>`).join('')}).join('')}</svg>`}
// new: a tempo on the scale that every row shares, 60 to 200 BPM
const LO=60,HI=200,at=b=>(Math.max(LO,Math.min(HI,b))-LO)/(HI-LO)*100;
const ruler=x=>`<span class="rule" style="--l:${mark(x)[1]}">${x.range?`<u style="left:${at(x.range[0])}%;width:${Math.max(2,at(x.range[1])-at(x.range[0]))}%"></u>`:''}<b style="left:${at(x.bpm)}%"></b></span>`;
const meter=e=>`<span class="ev" role="img" aria-label="${evidence(e).map(([k,s])=>`${k} ${s}`).join(', ')}">${evidence(e).map(([k,s])=>`<i class="${s}" title="${k}: ${s}"></i>`).join('')}</span>`;

/* ---------- links and rows ---------- */
const link=(n,label=n)=>`<button class="link" data-open="${esc(n)}">${esc(label)}</button>`,out=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
// a genre name opens its full entry when there is one, and the prompts that name it otherwise
const genre=t=>{const n=fullByKey.get(key(t));return n?link(n,t):`<button class="link" data-tag="${esc(t)}">${esc(t)}</button>`};
const node=(n,bare)=>{const x=byName.get(n);return x?`<button class="node" data-open="${esc(n)}">${bullet(x)}<span>${esc(n)}</span>${x.year&&!bare?`<small>${x.year}</small>`:''}</button>`:`<span class="node out" title="No entry in this reference">${esc(n)}</span>`};
const kv=rows=>`<dl class="kv">${rows.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${v}</dd>`).join('')}</dl>`,flow=a=>`<p class="flow">${a.join('')}</p>`,note=t=>`<p class="note">${t}</p>`,bullets=a=>`<ul class="list">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const playBtn=x=>{const id=x.clip?'':x.tech?.demo||x.tech?.parts&&x.tech.id;return x.clip?`<button class="pl" data-clip="${esc(x.n)}" aria-label="Play ${esc(x.n)}">${ICON.play}</button>`:id?`<button class="pl" data-tech="${id}" aria-label="Play ${esc(techs.get(id).name)}">${ICON.play}</button>`:'<span class="pl off"></span>'};
const addBtn=(x,label)=>{const on=S.blend.includes(x.n);return `<button class="add ${label?'btn':''} ${on?'in':''}" data-toggle="${esc(x.n)}" aria-label="${on?'Remove':'Add'} ${esc(x.n)}" ${label?'data-label':''} ${on?`style="--c:${colour(x.n)}"`:''}>${on?ICON.check:ICON.add}${label?`<span>${on?'In the blend':'Add to blend'}</span>`:''}</button>`};
const about=t=>t.harmony?t.harmony.list.map(c=>c[0]).join(' '):t.tab=='instruments'?t.year:t.bpm+' BPM';
const kitRow=(x,text)=>`<div class="kit">${playBtn(x)}<span>${link(x.n)}${text?`<small>${esc(text)}</small>`:''}</span><span class="pre" style="--l:${mark(x)[1]}">${x.tab=='instruments'?'':thumb(x)}</span>${addBtn(x)}</div>`;
/** The one-line facts of a genre. A value that no source gives says so. */
function vitals(x,short){
 const cell=(l,v,under)=>`<div><dt>${l}</dt><dd>${v}<small>${under}</small></dd></div>`;
 return `<dl class="vit">${cell('Tempo',x.range?`${x.range[0]} to ${x.range[1]}`:`${x.bpm} BPM`,x.range?`prompt ${x.bpm}`:'prompt, no sourced range')}${short||!x.k?'':cell('Key',x.k,'prompt')}${cell('Groove',x.beat?`<span class="${x.lent?'borrowed':''}" title="${esc(x.beat.name)}${x.lent?', common in the family':''}">${fingerprint(x.beat)}</span>`:'<span class="none">None</span>',x.beat?x.feel:'no beat linked')}${cell('Since',x.year||'<span class="none">Unknown</span>',x.year?'unchecked':'no year in the sources')}</dl>`}

/* ---------- new: a sketch, the toolkit of a genre played together ---------- */
const LAYERS=[['drums','Drums'],['basslines','Bass'],['chords','Chords']];
const fill=(notes,len,bars)=>Array.from({length:Math.ceil(bars/len)},(_,i)=>notes.filter(n=>n[0]<len*16).map(([s,d,p,v])=>[s+i*len*16,d,p,v])).flat().filter(n=>n[0]<bars*16);
const near=by=>((by%12+18)%12)-6; // the shorter way to move a part: -6 to +5 semitones
/** One technique from up to three: each part in the tempo and the key that are given, looped to one length. The picks are {drums, basslines, chords}. */
function stack(name,bpm,pc,picks){
 const {drums,basslines:bass,chords}=picks,parts={},voices={},layer={};
 const bars=chords?Math.min(chords.bars,12):Math.max(drums?.bars||1,bass?.bars||1,2);
 const put=(l,t,n,notes)=>{parts[n]=notes;voices[n]=t.voices[n];(layer[l]??=[]).push(n)};
 const groove=drums||chords||bass;
 if(groove)for(const n of Object.keys(groove.parts).filter(n=>DRUMS[n]))put('drums',groove,n,fill(groove.parts[n],groove.bars,bars));
 // the chord that sounds in each bar, as semitones above the key note
 const roots=chords?chords.harmony.list.flatMap(([, up,,len])=>Array(len).fill(near(up))):[];
 // a bassline made from the kick has no notes of its own
 const tune=bass?Object.keys(bass.parts).filter(n=>!DRUMS[n]):[];
 if(tune.length){
  // the first note of a bassline is taken as its key note
  const first=tune.flatMap(n=>bass.parts[n]).sort((a,b)=>a[0]-b[0]||a[2]-b[2])[0],by=near(pc-first[2]);
  // a bass on one note follows the chords; a bass with its own tune keeps it
  const follows=chords&&new Set(tune.flatMap(n=>bass.parts[n]).map(n=>n[2]%12)).size==1;
  for(const n of tune)put('basslines',bass,n,fill(bass.parts[n],bass.bars,bars).map(([s,d,p,v])=>[s,d,p+by+(follows?roots[Math.floor(s/16)%roots.length]:0),v]))}
 if(chords){
  const by=near(pc-chords.harmony.key);
  for(const n of ['chord',...(tune.length?[]:['bass'])])put('chords',chords,n,chords.parts[n].filter(x=>x[0]<bars*16).map(([s,d,p,v])=>[s,d,p+by,v]))}
 return {id:'sketch:'+name,name:name+' sketch',of:name,sketch:true,kind:'Sketch',bpm,bars,parts,voices,layer,picks,pc,muted:new Set}}
const sketches={};
/** The sketch of a genre: its first pattern of each layer, in the tempo and key of its prompt. */
function sketchOf(x){
 return sketches['sketch:'+x.n]??=stack(x.n,x.bpm,x.k?pcOf(x.k):9,Object.fromEntries(LAYERS.map(([tab])=>[tab,offers(x,tab)[0]?.[0]])))}
const keyName=(pc,minor=true)=>spell(pc,minor?'minor':'major')[pc]+(minor?' minor':' major');
/** The controls of a sketch: a switch and a choice for each layer. `choices` gives the patterns to offer per layer as [technique, own]. */
function sketchView(sk,choices,head){
 return `<div class="sk" data-sk="${esc(sk.id)}"><div class="top"><b>${head}<small>${sk.bpm} BPM, ${sk.bars} bars</small></b><button class="btn sm main" data-sketch="${esc(sk.id)}" data-label>${ICON.play}<span>Play sketch</span></button><button class="btn sm" data-skmidi="${esc(sk.id)}">${ICON.down}MIDI</button></div>
 ${LAYERS.map(([tab,label])=>{const t=sk.picks[tab],opts=choices[tab]||[];return t?`<div class="lay ${sk.layer[tab]?.every(n=>sk.muted.has(n))?'off':''}" style="--l:${TAB[tab][3]}"><button class="on" data-mute="${tab}" aria-pressed="${!sk.layer[tab]?.every(n=>sk.muted.has(n))}" aria-label="${label} on or off"><i></i></button><span>${label}</span>
  <select data-pick="${tab}" aria-label="${label} pattern">${opts.map(([o,own])=>`<option value="${o.id}" ${o==t?'selected':''}>${esc(o.name)}${own?'':' (family)'}</option>`).join('')}</select><span class="pre">${mini(t)}</span></div>`:`<div class="lay off"><span></span><span>${label}</span><span class="note">No pattern linked</span></div>`}).join('')}</div>`}

/* ---------- the blend ---------- */
// one item from each in turn, skip repeats; only the first tempo and the first key stay, so the blend does not ask for two
function weave(){
 const taken=new Set(),seen=new Set(),o=[];
 const lists=S.blend.map(n=>({n,v:items(byName.get(n).p).filter(t=>{const kind=/\bbpm\b/i.test(t)?'tempo':/^[A-G](#|♯|b|♭| sharp| flat)? (major|minor)$/i.test(t)?'key':'';if(!kind)return true;if(taken.has(kind))return false;taken.add(kind);return true})}));
 for(let i=0;i<Math.max(0,...lists.map(l=>l.v.length));i++)for(const l of lists){const t=l.v[i];if(!t||seen.has(key(t)))continue;seen.add(key(t));o.push({t,n:l.n})}
 return o}
/** new: the sketch of the blend. The first genre gives the tempo, the key and each layer that no pattern in the blend fills. */
function benchSketch(){
 const xs=S.blend.map(n=>byName.get(n)),g=xs.find(x=>x.full),first=xs.find(x=>x.bpm);
 if(!first)return null;
 const picks=Object.fromEntries(LAYERS.map(([tab])=>[tab,xs.find(x=>x.tab==tab&&x.tech.parts&&(tab!='drums'||isBeat(x.tech)))?.tech||g&&offers(g,tab)[0]?.[0]]));
 const k=xs.find(x=>x.k)?.k;
 return Object.assign(stack('Blend',first.bpm,k?pcOf(k):9,picks),{minor:!k||k.endsWith('m')})}
// tempo and pitch as numbers: a quarter note lasts 60,000 / BPM ms, and a MIDI note m sounds at 440 x 2^((m - 69) / 12) Hz
const numbers=(bpm,pc)=>`<dl class="nums">${[['1/4',1],['1/8 dotted',.75],['1/8',.5],['1/16',.25]].map(([l,f])=>`<div><dt>${l} delay</dt><dd>${Math.round(6e4/bpm*f)} ms</dd></div>`).join('')}<div><dt>1 bar</dt><dd>${(240/bpm).toFixed(2)} s</dd></div><div><dt>16 bars</dt><dd>${Math.round(3840/bpm)} s</dd></div>${[24,36].map(o=>`<div><dt>${NOTE[pc]}${o/12-1}</dt><dd>${(440*2**((pc+o-69)/12)).toFixed(1)} Hz</dd></div>`).join('')}</dl>`;
let bench=null;
function drawBlend(){
 const w=weave(),size=w.map(o=>o.t).join(', ').length,over=size>MAX,words=w.map(o=>`<u style="--c:${colour(o.n)}">${esc(o.t)}</u>`).join(', '),two=S.blend.filter(n=>byName.get(n).full);
 bench=benchSketch();if(bench)sketches[bench.id]=bench;
 $('#blend').innerHTML=`<div class="stops">${S.blend.map((n,i)=>`<span class="stop" style="--c:${colour(n)}"><button class="link" data-open="${esc(n)}">${esc(n)}</button><button data-move="${i},-1" aria-label="Move ${esc(n)} earlier" ${i?'':'disabled'}>${ICON.left}</button><button data-move="${i},1" aria-label="Move ${esc(n)} later" ${i<S.blend.length-1?'':'disabled'}>${ICON.right}</button><button data-toggle="${esc(n)}" aria-label="Remove ${esc(n)}">${ICON.x}</button></span>`).join('')}</div>
 <p class="words" tabindex="0">${words||'Add genres, chords, drums or instruments. Their words interleave here as one Suno prompt.'}</p>
 <div class="acts"><span class="size ${over?'over':''}">${size} of 1,000${over?'. Remove one to fit Suno’s limit.':''}</span>${S.blend.length?'<button class="link" data-clear>Clear</button>':''}${two.length>1?`<a class="ib" data-compare href="compare.html#${two.slice(0,3).map(encodeURIComponent).join('|')}" aria-label="Compare the genres of the blend" title="Compare the genres of the blend">${ICON.pair}</a>`:''}${bench?`<button class="ib" data-sketch="${bench.id}" aria-label="Play the blend as a sketch" title="Play the blend as a sketch">${ICON.play}</button>`:''}<button class="ib" data-tall aria-label="Open the workbench" title="Open the workbench: prompt, sketch and numbers">${ICON.up}</button><button class="btn main" data-copy ${w.length?'':'disabled'}>Copy prompt</button></div>
 <div class="bench"><section><h3>Prompt, coloured by where each word came from</h3><p class="full">${words}</p></section>
 <section><h3>Sketch: the patterns of the blend in one tempo and key</h3>${bench?sketchView(bench,Object.fromEntries(LAYERS.map(([tab])=>[tab,bench.picks[tab]?[[bench.picks[tab],true]]:[]])),keyName(bench.pc,bench.minor)):note('Add a genre or a pattern to hear the blend.')}</section>
 <section><h3>Numbers at this tempo and key</h3>${bench?numbers(bench.bpm,bench.pc):''}</section></div>`;
 store('blend',S.blend)}
async function copy(b){
 try{await navigator.clipboard.writeText(weave().map(o=>o.t).join(', '));b.textContent='Copied'}
 catch{document.body.classList.add('tall');getSelection().selectAllChildren($('.full'));b.textContent='Selected. Press Ctrl+C'}
 setTimeout(()=>b.isConnected&&(b.textContent='Copy prompt'),1800)}
function toggle(n){
 if(S.blend.includes(n)){S.blend=S.blend.filter(b=>b!=n);delete S.hue[n]}else S.blend.push(n);
 blendChanged()}
// the entry stays as it is, so a clip or a pattern plays on
function blendChanged(){for(const b of $$('.add'))b.outerHTML=addBtn(byName.get(b.dataset.toggle),b.dataset.label!=null);drawBlend();drawPlayer()}

/* ---------- the player ---------- */
// the values of the voices fill the recipe, so the text and the player cannot differ
/** A progression in the chosen key: every part but the drums moves by the shorter way. */
function tuned(t){
 if(!t.harmony||S.key==null)return t;
 const by=near(S.key-t.harmony.key);
 return {...t,harmony:{...t.harmony,key:t.harmony.key+by},parts:Object.fromEntries(Object.entries(t.parts).map(([n,notes])=>[n,DRUMS[n]?notes:notes.map(([s,d,p,v])=>[s,d,p+by,v])]))}}
const audio=new Audio(),P={n:'',id:'',tech:null,last:null};audio.preload='none';
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`,sounding=n=>P.n==n&&!audio.paused;
function playClip(n){
 const x=byName.get(n);stopTech();P.last=null;
 if(P.id!=x.clip){P.id=x.clip;audio.src=CLIPS+encodeURIComponent(clips.get(x.clip).file)}
 const same=P.n==n;P.n=n;audio.paused||!same?audio.play().catch(e=>{if(e.name!='AbortError'){P.fail=n;drawPlayer()}}):audio.pause();P.fail='';drawPlayer()}
function stopTech(){P.tech?.stop();P.tech=null}
/** Plays a technique or a sketch from a bar. Without a bar the button is a switch. */
function playTech(t,from){
 const was=P.tech?.id;stopTech();audio.pause();
 if(from==null&&was==t.id)return drawPlayer();
 P.last=t;
 P.tech=Object.assign(play(t,from||0,!t.sections,()=>{P.tech=null;drawPlayer()}),{id:t.id,steps:notesOf(t).bars*16});drawPlayer();
 const frame=()=>{if(P.tech?.id!=t.id)return;cursor();requestAnimationFrame(frame)};frame()}
const techOf=id=>sketches[id]||tuned(techs.get(id));
/** What the deck shows: what sounds, else the open entry. */
function nowPlaying(){
 const t=P.tech&&P.last;
 if(t)return {t,n:t.sketch?t.name:t.name,open:t.sketch?byName.has(t.of)&&t.of:t.name,sub:t.sketch?`${t.bpm} BPM, ${Object.keys(t.layer).map(l=>LAYERS.find(a=>a[0]==l)[1].toLowerCase()).join(', ')}`:`${t.kind}, ${t.bpm} BPM`,l:t.sketch?'':mark(byName.get(t.name))[1]};
 // a scene offers the clip of its first genre that has one, and a concept the pattern of its figure
 const cur=byName.get(!audio.paused&&P.n||S.cur)||byName.get('Acid house'),x=cur.scene&&byName.get(cur.scene.genres.find(n=>byName.get(n)?.clip))||cur,c=clips.get(x.clip);
 const tech=!c&&(x.tech?.parts?x.tech:techs.get(x.tech?.demo)||x.concept&&(sketches['fig:'+x.concept.figure]||techs.get(x.concept.tech)));
 return {x,c,t:tech,n:tech?tech.name:x.n,open:tech?tech.name:x.n,l:mark(tech?byName.get(tech.name):x)[1],sub:P.fail==x.n?'The clip did not load. Check that its file is in the clips folder.':c?`${c.title} by ${c.artist}`:tech?`${tech.kind}, ${tech.bpm} BPM`:'Nothing to play for this one'}}
function drawPlayer(){
 const {x,c,t,n,open,sub,l}=nowPlaying(),live=t?P.tech?.id==t.id:c&&sounding(x.n);
 $('#deck').style.setProperty('--l',l||'var(--acc)');
 $('#deck').innerHTML=`${t||c?`<button class="pl" ${t?t.sketch?`data-sketch="${esc(t.id)}"`:`data-tech="${t.id}"`:`data-clip="${esc(x.n)}"`} aria-label="${live?'Stop':'Play'} ${esc(n)}">${live?ICON.pause:ICON.play}</button>`:'<span class="pl off"></span>'}<div class="who">${open?link(open,n):`<b class="link">${esc(n)}</b>`}<span>${esc(sub)}</span></div>
 ${t?seekBar(`data-pattern="${esc(t.id)}"`,'Position in the pattern',mini(t,128)):c?seekBar(`data-seek="${x.clip}"`,'Position in the clip',wave(x.clip)):'<span></span>'}<time></time><div class="tools">${document.body.classList.contains('app')?`<button class="ib" data-wide aria-label="Show or hide the list" title="Show or hide the list">${ICON.wide}</button>`:''}<button class="ib" data-theme aria-label="Light or dark" title="Light or dark">${ICON.sun}</button></div>`;
 for(const b of $$('[data-clip],[data-tech],[data-sketch]')){const {clip,tech,sketch,label}=b.dataset,on=clip?sounding(clip):P.tech?.id==(tech||sketch);b.classList.toggle('live',on);$('.i',b).outerHTML=on?ICON.pause:ICON.play;if(label!=null)$('span',b).textContent=(on?clip?'Pause ':'Stop ':'Play ')+(clip?'clip':sketch?'sketch':'pattern')}
 cursor()}
function cursor(){
 const total=audio.duration||long(P.id)||1,done=audio.currentTime/total,pos=P.tech?P.tech.position():null,set=(s,f)=>{s.style.setProperty('--p',f);s.setAttribute('aria-valuenow',Math.round(f*100))};
 for(const s of $$('[data-seek]'))set(s,s.dataset.seek==P.id?done:0);
 // the thumbnail of the player shows at most 8 bars, or the whole of a form
 for(const s of $$('[data-pattern]')){const t=techOf(s.dataset.pattern),steps=t.sections?P.tech?.steps||1:Math.min(128,t.bars*16);set(s,pos==null||P.tech.id!=t.id?0:Math.min(1,pos%(t.sections?Infinity:steps)/steps))}
 const time=$('#deck time'),clip=$('#deck [data-seek]')?.dataset.seek;
 time.textContent=clip?clip==P.id?`${clock(audio.currentTime)} / ${clock(total)}`:clock(long(clip)):pos==null?'':`Bar ${Math.floor(pos/16)+1} of ${P.tech.steps/16}`;
 const mine=pos!=null&&byName.get(S.cur)?.tech?.id==P.tech.id;
 for(const r of $$('#entry .roll')){const head=$('.head',r),{left,w,steps}=r.dataset;head.setAttribute('visibility',mine?'visible':'hidden');if(mine){const px=+left+pos%steps*w;head.setAttribute('x1',px);head.setAttribute('x2',px)}}
 let bar=0;const h=byName.get(S.cur)?.tech?.harmony;if(h)$$('.harm li').forEach((li,i)=>{const from=bar;bar+=h.list[i][3];li.classList.toggle('now',mine&&pos/16>=from&&pos/16<bar)})}
function seek(s,f){
 f=Math.max(0,Math.min(.999,f));
 if(s.dataset.pattern){const t=techOf(s.dataset.pattern);return playTech(t,Math.floor(f*(t.sections?notesOf(t).bars:Math.min(8,t.bars))))}
 const id=s.dataset.seek;if(P.id!=id||audio.paused)playClip((all.find(x=>x.clip==id&&x.n==S.cur)||all.find(x=>x.clip==id)).n);
 const go=()=>{audio.currentTime=f*(audio.duration||long(id));cursor()};audio.readyState?go():audio.addEventListener('loadedmetadata',go,{once:true})}
audio.ontimeupdate=cursor;audio.onplay=audio.onpause=audio.onended=drawPlayer;audio.onerror=()=>{P.fail=P.n;drawPlayer()};
function download(t,name=t.id){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([midiFile(t)],{type:'audio/midi'}));a.download=name.replace(/[^\w-]+/g,'-').toLowerCase()+'.mid';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ---------- the frame of every screen ---------- */
/** The sections. On the list screen a section is a view of the page; on any other screen it is a link to that page. */
function drawTabs(tab,counts){
 $('#tabs').innerHTML=TABS.map(([id,label,,,gap])=>`<a href="app.html#tab=${id}" data-tab="${id}" class="${gap?'gap':''}" aria-current="${id==tab}">${label}${counts?`<small>${counts[id]||0}</small>`:''}</a>`).join('')}
// new: a card for the genre under the pointer
let hover=0;
function card(b){
 const x=byName.get(b.dataset.open),box=b.getBoundingClientRect(),c=$('#card')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'card',hidden:true}));
 if(!x?.full||b.closest('#deck,#blend,.tr'))return;
 c.innerHTML=`<b>${esc(x.n)}</b> <span class="note">${esc(x.g)}</span>${vitals(x,true)}<p>${esc(x.full.definition[0][0])}</p>`;c.hidden=false;
 c.style.left=Math.max(8,Math.min(innerWidth-276,box.left))+'px';c.style.top=(box.bottom+c.offsetHeight+10>innerHeight?box.top-c.offsetHeight-6:box.bottom+6)+'px'}
if(matchMedia('(hover:hover)').matches){
 document.addEventListener('mouseover',e=>{const b=e.target.closest?.('[data-open]');clearTimeout(hover);if(b)hover=setTimeout(()=>card(b),350);else if($('#card'))$('#card').hidden=true});
 document.addEventListener('scroll',()=>{clearTimeout(hover);if($('#card'))$('#card').hidden=true},true)}

/** The clicks that mean the same on every screen. A screen gives PAGE.open to show a thing itself; otherwise the list screen opens it. */
document.addEventListener('click',e=>{
 const s=e.target.closest('.seek');if(s){const r=s.getBoundingClientRect();return seek(s,(e.clientX-r.left)/r.width)}
 const b=e.target.closest('button,[data-row],.hitbox');if(!b)return;const d=b.dataset;
 if($('#card'))$('#card').hidden=true;
 if(d.clip)playClip(d.clip);else if(d.tech)playTech(techOf(d.tech));else if(d.sketch)playTech(sketches[d.sketch]);else if(d.toggle)toggle(d.toggle);
 else if(d.open)PAGE.open?PAGE.open(d.open):location.href='app.html#entry='+encodeURIComponent(d.open);
 else if(d.skmidi)download(sketches[d.skmidi],sketches[d.skmidi].name);
 else if(d.mute){const sk=sketches[b.closest('.sk').dataset.sk],names=sk.layer[d.mute]||[],off=names.every(n=>sk.muted.has(n));for(const n of names)off?sk.muted.delete(n):sk.muted.add(n);b.setAttribute('aria-pressed',off);b.closest('.lay').classList.toggle('off',!off)}
 else if(d.move){const [i,by]=d.move.split(',').map(Number);[S.blend[i],S.blend[i+by]]=[S.blend[i+by],S.blend[i]];drawBlend()}
 else if('theme' in d){const t=document.documentElement.dataset.theme=='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.theme=t}catch{}PAGE.themed?.()}
 else if('tall' in d)document.body.classList.toggle('tall');
 else if('clear' in d){S.blend=[];S.hue={};blendChanged()}
 else if('copy' in d)copy(b)});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select'))return;
 const s=e.target.closest?.('.seek'),by={ArrowLeft:-.05,ArrowRight:.05}[e.key];
 if(s&&by){e.preventDefault();return seek(s,+s.getAttribute('aria-valuenow')/100+by)}
 if(e.key==' '&&!e.target.matches('button,a')){e.preventDefault();$('#deck .pl')?.click()}});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{try{if(localStorage.theme)return}catch{}document.documentElement.dataset.theme=e.matches?'dark':'light'});
