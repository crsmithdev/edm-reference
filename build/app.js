// Short forms: e is a full entry, t a technique, x a thing with a list row (a genre or a technique).
const CLIPS='clips/';
const MAX=1000,HUES=['#ffcb6b','#82aaff','#c3e88d','#f78c6c','#c792ea','#89ddff'];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),key=s=>s.trim().toLowerCase(),items=p=>p.split(',').map(s=>s.trim()).filter(Boolean);

// a section: [id, label, two letters, colour]; a true fifth part opens a group
const TABS=[['genres','Genres','Ge','#ff9cda'],['drums','Drums','Dr','#f78c6c',1],['basslines','Basslines','Ba','#c792ea'],['chords','Chords','Ch','#82aaff'],['structures','Structures','St','#c3e88d'],['sounds','Sounds','So','#89ddff',1],['instruments','Instruments','In','#ffcb6b'],['concepts','Concepts','Co','#5fe0c7',1],['scenes','Scenes','Sc','#e8907a']];
// a family: [two letters, colour]; the families of the full entries come first
const TAB=Object.fromEntries(TABS.map(t=>[t[0],t]));
const FAMS={House:['Ho','#ffcb6b'],Techno:['Te','#ff7088'],Trance:['Tr','#82aaff'],Bass:['Ba','#c792ea'],'Breakbeat and drum and bass':['Bb','#c3e88d'],'Hard dance and hardcore':['Hd','#f78c6c'],'Disco and synth':['Di','#ff9cda'],'Electro and breaks':['El','#5fe0c7'],'Ambient and downtempo':['Am','#89ddff'],Electronica:['Ec','#d9e07a'],'Latin and Brazilian club':['La','#e8907a'],'African club':['Af','#d9a066'],'Asian club':['As','#f48fb1'],'Industrial and noise':['In','#9aa6d6'],Experimental:['Ex','#b4a7f5'],'Pop and wave':['Po','#7f9bff'],'Phonk and internet':['Ph','#a5e05b'],'Game and chip':['Ga','#6fd59a'],
 'Other electronic':['Oe','#89ddff'],Rock:['Ro','#f78c6c'],'Latin, African and Caribbean':['Lc','#ff9cda'],'Hip-hop':['Hh','#ffcb6b'],Pop:['Pp','#82aaff'],'R&B, soul and gospel':['Rb','#c792ea'],'Folk and country':['Fo','#c3e88d'],'Classical, score and world':['Cl','#e6d3a8'],Metal:['Me','#ff7088'],Traditional:['Td','#a9afd1'],Jazz:['Ja','#5fe0c7']};

const clips=new Map(D.clips.map(c=>[c.id,c])),techs=new Map(D.techniques.map(t=>[t.id,t]));
const tuneOf=t=>Object.keys(t.parts).filter(n=>!DRUMS[n]);
// a variation is a technique of its own to the player: "rolling-16ths~2" is the second one of "rolling-16ths"
for(const t of D.techniques){
 t.base=t.id;
 // the first note of a bassline is taken as its key note, and its variations keep it
 if(t.tab=='basslines')t.root=tuneOf(t).flatMap(n=>t.parts[n]).sort((a,b)=>a[0]-b[0]||a[2]-b[2])[0]?.[2];
 t.variations?.forEach((v,i)=>techs.set(`${t.id}~${i+1}`,{...t,...v,id:`${t.id}~${i+1}`,name:`${t.name}: ${v.name}`,variations:null}))}
const family=t=>[techs.get(t.base),...(techs.get(t.base).variations||[]).map((v,i)=>techs.get(`${t.base}~${i+1}`))];
const users=Map.groupBy(D.entries.flatMap(e=>e.techniques.map(i=>[i,e])),x=>x[0]),usedIn=t=>(users.get(t.base)||[]).map(x=>x[1]);
const bpmOf=p=>+(p.match(/(\d+)(?:\s*(?:-|to|–)\s*\d+)?\s*bpm/i)||[])[1]||0;
const keyOf=p=>{const m=p.match(/\b([A-G])(#|♯|b|♭| sharp| flat)? (major|minor)\b/i);return m?m[1].toUpperCase()+({'#':'♯','♯':'♯',' sharp':'♯',b:'♭','♭':'♭',' flat':'♭'}[(m[2]||'').toLowerCase()]||'')+(m[3].toLowerCase()=='minor'?'m':''):''};
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FLAT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],pitchName=p=>NOTE[p%12]+(Math.floor(p/12)-1);
// the keys that are written with flats
const spell=(at,mode)=>((mode=='minor'?[0,2,3,5,7,10]:[1,3,5,6,8,10]).includes(at)?FLAT:NOTE);
const pcOf=k=>{const i=NOTE.indexOf(k.replace('m','')),j=FLAT.indexOf(k.replace('m',''));return i<0?j:i};

// a verdict is 'fits' or 'off'; the reader's own stands above the one that the build read from data/review.json
const kept=(()=>{try{return JSON.parse(localStorage.verdicts||'{}')}catch{return {}}})(),verdict=id=>kept[id]??D.review[id];
const tested=e=>e.tested||verdict('prompt:'+e.name)=='fits';

/* ---------- facts that the page derives from the data it has ---------- */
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
// a fill is no beat, and a bassline made from the kick has no notes of its own
const layered=t=>t.parts&&(t.tab=='drums'?isBeat(t):t.tab!='basslines'||tuneOf(t).length);
const PLAIN=['four-on-floor','half-time','hard-kick']; // beats that many genres share, so they say little about one
/** The patterns a genre offers for one layer: its own first, the one named after it in front, then those that few genres share at a tempo within 15%, then the nearest tempo, then those common in its family at a tempo within 15%. */
function offers(x,tab){
 const late=t=>t.name.startsWith(x.n+' ')?-1:+(PLAIN.includes(t.id)||!fits(t,x.bpm));
 const own=x.full.techniques.map(i=>techs.get(i)).filter(t=>t.tab==tab&&layered(t)).sort((a,b)=>late(a)-late(b)||Math.abs(a.bpm-x.bpm)-Math.abs(b.bpm-x.bpm));
 return [...own.map(t=>[t,true]),...staples(x.g,tab).filter(t=>!own.includes(t)&&fits(t,x.bpm)&&layered(t)).slice(0,4).map(t=>[t,false])]}

// every thing that has a list row and can join the blend, by name; g is its family or its kind
const all=[
 ...D.entries.map(e=>({n:e.name,tab:'genres',p:e.prompt,g:e.family,full:e,clip:e.clip,bpm:bpmOf(e.prompt),k:keyOf(e.prompt),
  hay:[e.name,...e.synonyms,e.family,...(e.began?.where||[]),e.prompt,...e.from,...e.to,...FIELDS.flatMap(k=>e[k].map(x=>x[0])),...e.references.map(r=>r.artist+' '+r.title),...e.techniques.map(i=>techs.get(i).name)]})),
 ...D.techniques.map(t=>({n:t.name,tab:t.tab,p:t.words,g:t.kind,tech:t,bpm:t.bpm||0,k:t.harmony?NOTE[t.harmony.key%12]+(t.harmony.mode=='minor'?'m':''):'',
  hay:[t.name,t.summary,t.words,t.kind,t.by||'',t.year||'',...t.facts.map(x=>x[0]),...(t.variations||[]).flatMap(v=>[v.name,v.sum]),...t.recipe.flat(),...(t.heard||[]).flatMap(h=>h.slice(0,2)),...usedIn(t).map(e=>e.name)]})),
 ...D.concepts.map(c=>({n:c.name,tab:'concepts',p:c.words,g:c.kind,concept:c,bpm:0,k:'',hay:[c.name,c.kind,c.sum,c.words,...c.facts.map(f=>f[0])]})),
 // a scene has no prompt and stays out of the blend. It plays the clip of its first genre that has one.
 ...D.scenes.map(s=>({n:s.name,tab:'scenes',p:'',g:s.region,scene:s,bpm:0,k:'',year:s.years[0],plays:s.genres.find(n=>D.entries.find(e=>e.name==n).clip),hay:[s.name,s.place,s.country,s.summary,...s.genres,...[...s.people,...s.labels,...s.places].flatMap(f=>f.slice(0,2)),...s.events.map(f=>f[1])]})),
 // a short entry has a prompt and sample songs, and no researched facts
 ...D.short.map(w=>({n:w.n,tab:'genres',p:w.p,g:w.f,u:w.u,bpm:bpmOf(w.p),k:keyOf(w.p),hay:[w.n,w.p,w.f,D.soundNotes[w.n]||'',...Object.values(D.mock.notes[w.n]||{})]}))];
for(const x of all)x.hay=x.hay.join(' ').toLowerCase();
const byName=new Map(all.map(x=>[x.n,x])),byKey=new Map([...D.short.map(w=>[key(w.n),w.n]),...D.entries.flatMap(e=>[e.name,...e.synonyms].map(n=>[key(n),e.name]))]);
const genres=all.filter(x=>x.full),kidsOf=new Map();
for(const x of genres){
 const e=x.full,beat=offers(x,'drums')[0];
 Object.assign(x,{range:e.range,year:e.year,beat:beat?.[0],lent:beat&&!beat[1],feel:beat?feelOf(beat[0]):'',
  parents:[...new Set(e.from.map(n=>byKey.get(key(n))||n))].filter(n=>n!=x.n)});
 for(const p of x.parents)if(byName.has(p))(kidsOf.get(p)||kidsOf.set(p,new Set).get(p)).add(x.n)}
// what a genre led to: the genres its own source lists, and each genre that names it as a parent
for(const x of genres)x.kids=[...new Set([...x.full.to.map(n=>byKey.get(key(n))||n),...(kidsOf.get(x.n)||[])])].filter(n=>n!=x.n);
const mark=x=>x.tab!='genres'?TAB[x.tab].slice(2):FAMS[x.g],bullet=x=>`<span class="bul" style="--l:${mark(x)[1]}" aria-hidden="true">${mark(x)[0]}</span>`;
/** When a genre began, as its source says it: one year, or the first and last year of a range. */
const span=b=>!b?.from?'':b.from==b.to?`${b.from}`:`${b.from} to ${b.to}`,country=w=>w.split(', ').at(-1);
const scenesOf=n=>D.scenes.filter(s=>s.genres.includes(n));
const era=y=>y?`${Math.floor(y/10)*10}s`:'';

const S={tab:'genres',scope:'',q:'',group:'',lo:0,hi:0,heard:false,feel:'',era:'',land:'',full:'',sort:'',desc:false,cur:'Acid house',lens:'sound',shown:{},picked:{},key:null,blend:['Acid house','303 acid line'],hue:{},rows:[]};
const colour=n=>S.hue[n]??=HUES.find(h=>!S.blend.some(b=>S.hue[b]==h))||HUES[S.blend.indexOf(n)%HUES.length];

// icons: one 20 px set, 1.75 stroke
const I=d=>`<svg class="i" viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const ICON={play:I('<path d="M6 4.2v11.6L15.6 10z" fill="currentColor"/>'),pause:I('<path d="M6 4.5h2.8v11H6zM11.2 4.5H14v11h-2.8z" fill="currentColor" stroke="none"/>'),add:I('<path d="M10 4v12M4 10h12"/>'),x:I('<path d="M5 5l10 10M15 5L5 15"/>'),check:I('<path d="M4 10.5l4 4 8-9"/>'),left:I('<path d="M12 4l-6 6 6 6"/>'),right:I('<path d="M8 4l6 6-6 6"/>'),
 sun:I('<circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>'),wide:I('<path d="M3 4h14v12H3zM8 4v12"/>'),down:I('<path d="M10 3v10M6 9.5l4 4 4-4M4 17h12"/>'),up:I('<path d="M4 12.5L10 7l6 5.5"/>'),
 pair:I('<path d="M3 4h5.5v12H3zM11.5 4H17v12h-5.5z"/>'),map:I('<circle cx="5" cy="14" r="1.6"/><circle cx="10" cy="6" r="1.6"/><circle cx="15.5" cy="11" r="1.6"/><path d="M6 12.6l3-5.2M11.4 7l2.9 2.9"/>'),list:I('<path d="M4 5h12M4 10h12M4 15h12"/>'),flow:I('<path d="M10 4v12M5.5 11.5L10 16l4.5-4.5"/>')};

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
  else{const notes=(t.tab=='chords'?tune.filter(([n])=>n!='bass'):tune).flatMap(x=>x[1]).filter(n=>n[0]<W),low=Math.min(...notes.map(n=>n[2])),range=Math.max(...notes.map(n=>n[2]))-low,span=Math.max(5,range),lo=low-(span-range)/2;
   for(const [s,l,p] of notes)d+=`M${s} ${((1-(p-lo)/span)*20.5).toFixed(1)}h${Math.max(.6,Math.min(l,W-s)-.2).toFixed(1)}v3.5h-${Math.max(.6,Math.min(l,W-s)-.2).toFixed(1)}z`}}
 return `<svg class="mini" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`}
const memo={},thumb=x=>memo[x.n]??=x.clip?wave(x.clip,40):x.tech?.parts?mini(x.tech):'';
const seekBar=(what,label,art)=>`<div class="seek" ${what} role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="base">${art}</div><div class="done">${art}</div></div>`;
// the first bar of a beat as three lanes of sixteen steps
const LANES=[['hat','ohat','shaker','ride'],['snare','clap','rim'],['kick']],prints={};
function fingerprint(t){
 return prints[t.id]??=`<svg class="fp" viewBox="0 0 67 12.6" preserveAspectRatio="none" role="img" aria-label="${esc(feelOf(t))}">${LANES.map((names,row)=>{
  const vel=Array(16).fill(0);for(const n of names)for(const [s,,,v] of t.parts[n]||[])if(s<16)vel[Math.floor(s)]=Math.max(vel[Math.floor(s)],v);
  return vel.map((v,i)=>`<rect x="${i*4+(i>>2)}" y="${row*4.5}" width="3.2" height="3.6" rx=".7" ${v?v<70?'class="ghost"':'':'class="rest"'}/>`).join('')}).join('')}</svg>`}
// a tempo on the scale that every row shares, 60 to 200 BPM
const LO=60,HI=200,at=b=>(Math.max(LO,Math.min(HI,b))-LO)/(HI-LO)*100;
const ruler=x=>!x.bpm?'':`<span class="rule" style="--l:${mark(x)[1]}">${x.range?`<u style="left:${at(x.range[0])}%;width:${Math.max(2,at(x.range[1])-at(x.range[0]))}%"></u>`:''}<b style="left:${at(x.bpm)}%"></b></span>`;
const meter=e=>`<span class="ev" role="img" aria-label="${evidence(e).map(([k,s])=>`${k} ${s}`).join(', ')}">${evidence(e).map(([k,s])=>`<i class="${s}" title="${k}: ${s}"></i>`).join('')}</span>`;

/* ---------- links and rows ---------- */
const link=(n,label=n)=>`<button class="link" data-open="${esc(n)}">${esc(label)}</button>`,out=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
// a genre name opens its entry when there is one, and the prompts that name it otherwise
const genre=t=>{const n=byKey.get(key(t));return n?link(n,t):`<button class="link" data-tag="${esc(t)}">${esc(t)}</button>`};
const node=(n,bare)=>{const x=byName.get(n);return x?`<button class="node" data-open="${esc(n)}">${bullet(x)}<span>${esc(n)}</span>${x.year&&!bare?`<small>${x.year}</small>`:''}</button>`:`<span class="node out" title="No entry in this reference">${esc(n)}</span>`};
const kv=rows=>`<dl class="kv">${rows.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${v}</dd>`).join('')}</dl>`,flow=a=>`<p class="flow">${a.join('')}</p>`,note=t=>`<p class="note">${t}</p>`,bullets=a=>`<ul class="list">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const playBtn=x=>{if(x.scene)return x.plays?`<button class="pl" data-clip="${esc(x.plays)}" aria-label="Play ${esc(x.plays)}">${ICON.play}</button>`:'<span class="pl off"></span>';if(x.concept)return FIGURES[x.concept.id].tech?`<button class="pl" data-sketch="fig:${x.concept.id}" aria-label="Play ${esc(x.n)}">${ICON.play}</button>`:'<span class="pl off"></span>';const id=x.clip?'':x.tech?.demo||x.tech?.parts&&x.tech.id;return x.clip?`<button class="pl" data-clip="${esc(x.n)}" aria-label="Play ${esc(x.n)}">${ICON.play}</button>`:id?`<button class="pl" data-tech="${id}" aria-label="Play ${esc(techs.get(id).name)}">${ICON.play}</button>`:'<span class="pl off"></span>'};
const addBtn=(x,label)=>{const on=S.blend.includes(x.n);return `<button class="add ${label?'btn':''} ${on?'in':''}" data-toggle="${esc(x.n)}" aria-label="${on?'Remove':'Add'} ${esc(x.n)}" ${label?'data-label':''} ${on?`style="--c:${colour(x.n)}"`:''}>${on?ICON.check:ICON.add}${label?`<span>${on?'In the blend':'Add to blend'}</span>`:''}</button>`};
const about=t=>t.harmony?t.harmony.list.map(c=>c[0]).join(' '):t.tab=='instruments'?t.year:t.bpm+' BPM';
const kitRow=(x,text)=>`<div class="kit">${playBtn(x)}<span>${link(x.n)}${text?`<small>${esc(text)}</small>`:''}</span><span class="pre" style="--l:${mark(x)[1]}">${x.tech?.parts||x.clip?thumb(x):''}</span>${x.scene?'':addBtn(x)}</div>`;
/** Two buttons for what the reader heard. A second click takes the verdict back. */
const judge=(id,yes,no)=>`<div class="verdict" data-of="${esc(id)}">${[['fits',yes],['off',no]].map(([v,l])=>`<button class="btn sm" data-verdict="${v}" aria-pressed="${verdict(id)==v}">${l}</button>`).join('')}</div>`;
/** The one-line facts of a genre. A value that no source gives says so. */
function vitals(x){
 const cell=(l,v,under)=>`<div><dt>${l}</dt><dd>${v}<small>${under}</small></dd></div>`;
 return `<dl class="vit">${cell('Tempo',x.range?`${x.range[0]} to ${x.range[1]}`:`<span class="hunch">${x.bpm} BPM</span>`,x.range?`prompt ${x.bpm}`:'a guess, from the prompt')}${!x.k?'':cell('Key',x.k,'prompt')}${cell('Groove',x.beat?`<span class="${x.lent?'borrowed':''}" title="${esc(x.beat.name)}${x.lent?', common in the family':''}">${fingerprint(x.beat)}</span>`:'<span class="none">None</span>',x.beat?x.feel:'no beat linked')}${cell('Began',span(x.full.began)||'<span class="none">Unknown</span>',esc(x.full.began?.where?.length?x.full.began.where.slice(0,2).join(', '):'no place in the sources'))}</dl>`}

/* ---------- the drums of the player: synthesized, or samples of a TR-808 ---------- */
const kits={},hasDrums=t=>Object.keys(t.parts).some(n=>DRUMS[n]);
/** The choice of the user, else the samples where the genre or the pattern names the machine. */
const kitOf=t=>kits[t.base||t.id]??(t.figure?false:t.sketch?!!byName.get(t.of)?.full?.techniques.includes('tr-808'):/\b808\b/.test([t.words,t.summary,...t.facts.map(f=>f[0]),...t.recipe.flat()].join(' ')));
const kitPick=t=>hasDrums(t)?`<label class="chip">Drums<select data-kit="${esc(t.base||t.id)}">${[['','synthesized'],['808','TR-808 samples']].map(([v,l])=>`<option value="${v}" ${!!v==kitOf(t)?'selected':''}>${l}</option>`).join('')}</select></label>`:'';

/* ---------- a sketch, the toolkit of a genre played together ---------- */
const LAYERS=[['drums','Drums'],['basslines','Bass'],['chords','Chords']];
const looped=(notes,len,bars)=>Array.from({length:Math.ceil(bars/len)},(_,i)=>notes.filter(n=>n[0]<len*16).map(([s,d,p,v])=>[s+i*len*16,d,p,v])).flat().filter(n=>n[0]<bars*16);
const near=by=>((by%12+18)%12)-6; // the shorter way to move a part: -6 to +5 semitones
/** One technique from up to three: each part in the tempo and the key that are given, looped to one length. The picks are {drums, basslines, chords}. */
function stack(name,bpm,pc,picks){
 const {drums,basslines:bass,chords}=picks,parts={},voices={},layer={};
 const most=Math.max(drums?.bars||1,bass?.bars||1,2),bars=chords?chords.bars*Math.ceil(most/chords.bars):most;
 const put=(l,t,n,notes)=>{parts[n]=notes;voices[n]=t.voices[n];(layer[l]??=[]).push(n)};
 const groove=drums||chords||bass;
 if(groove)for(const n of Object.keys(groove.parts).filter(n=>DRUMS[n]))put('drums',groove,n,looped(groove.parts[n],groove.bars,bars));
 // the chord that sounds in each bar, as semitones above the key note
 const roots=chords?chords.harmony.list.flatMap(([, up,,len])=>Array(len).fill(near(up))):[];
 const tune=bass?tuneOf(bass):[];
 if(tune.length){
  const by=near(pc-bass.root);
  // a bass on one note follows the chords; a bass with its own tune keeps it
  const follows=chords&&new Set(tune.flatMap(n=>bass.parts[n]).map(n=>n[2]%12)).size==1;
  for(const n of tune)put('basslines',bass,n,looped(bass.parts[n],bass.bars,bars).map(([s,d,p,v])=>[s,d,p+by+(follows?roots[Math.floor(s/16)%roots.length]:0),v]))}
 if(chords){
  const by=near(pc-chords.harmony.key);
  for(const n of ['chord',...(tune.length?[]:['bass'])])put('chords',chords,n,looped(chords.parts[n],chords.bars,bars).map(([s,d,p,v])=>[s,d,p+by,v]))}
 return {id:'sketch:'+name,name:name+' sketch',of:name,sketch:true,kind:'Sketch',bpm,bars,parts,voices,layer,picks,pc,muted:new Set}}
const sketches={};
/** The sketch of a genre: its first pattern of each layer, in the tempo and key of its prompt. */
function sketchOf(x){
 return sketches['sketch:'+x.n]??=stack(x.n,x.bpm,x.k?pcOf(x.k):9,Object.fromEntries(LAYERS.map(([tab])=>[tab,offers(x,tab)[0]?.[0]])))}
const keyName=(pc,minor=true)=>spell(pc,minor?'minor':'major')[pc]+(minor?' minor':' major');
/** The controls of a sketch: a switch and a choice for each layer. `choices` gives the patterns to offer per layer as [technique, own]. */
function sketchView(sk,choices,head){
 return `<div class="sk" data-sk="${esc(sk.id)}"><div class="top"><b>${head}<small>${sk.bpm} BPM, ${sk.bars} bars</small></b>${kitPick(sk)}<button class="btn sm main" data-sketch="${esc(sk.id)}" data-label>${ICON.play}<span>Play sketch</span></button><button class="btn sm" data-skmidi="${esc(sk.id)}">${ICON.down}MIDI</button></div>
 ${LAYERS.map(([tab,label])=>{const t=sk.picks[tab],opts=choices[tab]||[];return t?`<div class="lay ${sk.layer[tab]?.every(n=>sk.muted.has(n))?'off':''}" style="--l:${TAB[tab][3]}"><button class="on" data-mute="${tab}" aria-pressed="${!sk.layer[tab]?.every(n=>sk.muted.has(n))}" aria-label="${label} on or off"><i></i></button><span>${label}</span>
  <select data-pick="${tab}" aria-label="${label} pattern">${opts.map(([o,own])=>{const all=family(o),name=esc(o.name)+(own?'':' (family)'),opt=(v,label)=>`<option value="${v.id}" ${v==t?'selected':''}>${label}</option>`;return all.length>1?`<optgroup label="${name}">${all.map((v,i)=>opt(v,i?`${esc(o.name)}: ${esc(o.variations[i-1].name)}`:esc(o.name))).join('')}</optgroup>`:opt(o,name)}).join('')}</select><span class="pre">${mini(t)}</span></div>`:`<div class="lay off"><span></span><span>${label}</span><span class="note">No pattern linked</span></div>`}).join('')}</div>`}

/* ---------- the blend ---------- */
// one item from each in turn, skip repeats; only the first tempo and the first key stay, so the blend does not ask for two
function weave(){
 const taken=new Set(),seen=new Set(),o=[];
 const lists=S.blend.map(n=>({n,v:items(byName.get(n).p).filter(t=>{const kind=/\bbpm\b/i.test(t)?'tempo':/^[A-G](#|♯|b|♭| sharp| flat)? (major|minor)$/i.test(t)?'key':'';if(!kind)return true;if(taken.has(kind))return false;taken.add(kind);return true})}));
 for(let i=0;i<Math.max(0,...lists.map(l=>l.v.length));i++)for(const l of lists){const t=l.v[i];if(!t||seen.has(key(t)))continue;seen.add(key(t));o.push({t,n:l.n})}
 return o}
/** The sketch of the blend. The first genre gives the tempo, the key and each layer that no pattern in the blend fills. */
function benchSketch(){
 const xs=S.blend.map(n=>byName.get(n)),g=xs.find(x=>x.full),first=xs.find(x=>x.bpm);
 if(!first)return null;
 // a variation that the user chose stays while its pattern does
 const pick=t=>{const own=t&&techs.get(S.picked[t.tab]);return own?.base==t?.base?own:t},picks=Object.fromEntries(LAYERS.map(([tab])=>[tab,pick(xs.find(x=>x.tab==tab&&layered(x.tech))?.tech||g&&offers(g,tab)[0]?.[0])]));
 const k=xs.find(x=>x.k)?.k;
 return Object.assign(stack('Blend',first.bpm,k?pcOf(k):9,picks),{minor:!k||k.endsWith('m')})}
// tempo and pitch as numbers: a quarter note lasts 60,000 / BPM ms, and a MIDI note m sounds at 440 x 2^((m - 69) / 12) Hz
const numbers=(bpm,pc)=>`<dl class="nums">${[['1/4',1],['1/8 dotted',.75],['1/8',.5],['1/16',.25]].map(([l,f])=>`<div><dt>${l} delay</dt><dd>${Math.round(6e4/bpm*f)} ms</dd></div>`).join('')}<div><dt>1 bar</dt><dd>${(240/bpm).toFixed(2)} s</dd></div><div><dt>16 bars</dt><dd>${Math.round(3840/bpm)} s</dd></div>${[24,36].map(o=>`<div><dt>${NOTE[pc]}${o/12-1}</dt><dd>${(440*2**((pc+o-69)/12)).toFixed(1)} Hz</dd></div>`).join('')}</dl>`;
let bench=null;
function drawBlend(){
 const w=weave(),size=w.map(o=>o.t).join(', ').length,over=size>MAX,words=w.map(o=>`<u style="--c:${colour(o.n)}">${esc(o.t)}</u>`).join(', ');
 const two=S.blend.filter(n=>byName.get(n).full);
 bench=benchSketch();if(bench)sketches[bench.id]=bench;
 $('#blend').innerHTML=`<div class="stops">${S.blend.map((n,i)=>`<span class="stop" style="--c:${colour(n)}"><button class="link" data-open="${esc(n)}">${esc(n)}</button><button data-move="${i},-1" aria-label="Move ${esc(n)} earlier" ${i?'':'disabled'}>${ICON.left}</button><button data-move="${i},1" aria-label="Move ${esc(n)} later" ${i<S.blend.length-1?'':'disabled'}>${ICON.right}</button><button data-toggle="${esc(n)}" aria-label="Remove ${esc(n)}">${ICON.x}</button></span>`).join('')}</div>
 <p class="words" tabindex="0">${words||'Add genres, chords, drums or instruments. Their words interleave here as one prompt.'}</p>
 <div class="acts"><span class="size ${over?'over':''}">${size} of 1,000${over?'. Remove one to fit the limit.':''}</span>${S.blend.length?'<button class="link" data-clear>Clear</button>':''}${two.length>1?`<a class="ib" href="${compareAt(two.slice(0,3))}" aria-label="Compare the genres of the blend" title="Compare the genres of the blend">${ICON.pair}</a>`:''}${bench?`<button class="ib" data-sketch="${bench.id}" aria-label="Play the blend as a sketch" title="Play the blend as a sketch">${ICON.play}</button>`:''}<button class="ib" data-tall aria-label="Open the workbench" title="Open the workbench: prompt, sketch and numbers">${ICON.up}</button><button class="btn main" data-copy ${w.length?'':'disabled'}>Copy prompt</button></div>
 <div class="bench"><section><h3>Prompt, coloured by where each word came from</h3><p class="full">${words}</p></section>
 <section><h3>Sketch: the patterns of the blend in one tempo and key</h3>${bench?sketchView(bench,Object.fromEntries(LAYERS.map(([tab])=>[tab,bench.picks[tab]?[[techs.get(bench.picks[tab].base),true]]:[]])),keyName(bench.pc,bench.minor)):note('Add a genre or a pattern to hear the blend.')}</section>
 <section><h3>Numbers at this tempo and key</h3>${bench?numbers(bench.bpm,bench.pc):''}</section></div>`}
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
 P.last=t;t.kit=kitOf(t);
 P.tech=Object.assign(play(t,from||0,!t.sections,()=>{P.tech=null;drawPlayer()}),{id:t.id,steps:notesOf(t).bars*16});drawPlayer();
 const frame=()=>{if(P.tech?.id!=t.id)return;cursor();requestAnimationFrame(frame)};frame()}
const techOf=id=>sketches[id]||(id.startsWith('fig:')?figureTech(D.concepts.find(c=>'fig:'+c.id==id)):tuned(techs.get(id)));
const nameOf=t=>techs.get(t.base).name;
/** What the deck shows: what sounds, else the open entry. */
function nowPlaying(){
 const t=P.tech&&P.last;
 if(t?.figure)return {t,n:t.name,open:t.figure,sub:`Concept, ${t.bpm} BPM`,l:TAB.concepts[3]};
 if(t)return {t,n:t.sketch?t.name:t.name,open:t.sketch?byName.has(t.of)&&t.of:nameOf(t),sub:t.sketch?`${t.bpm} BPM, ${Object.keys(t.layer).map(l=>LAYERS.find(a=>a[0]==l)[1].toLowerCase()).join(', ')}`:`${t.kind}, ${t.bpm} BPM`,l:t.sketch?'':mark(byName.get(nameOf(t)))[1]};
 const cur=byName.get(!audio.paused&&P.n||S.cur)||byName.get('Acid house'),x=byName.get(cur.plays)||cur,c=clips.get(x.clip);
 if(x.concept&&FIGURES[x.concept.id].tech){const t=techOf('fig:'+x.concept.id);return {t,n:t.name,open:x.n,sub:`Concept, ${t.bpm} BPM`,l:TAB.concepts[3]}}
 const tech=!c&&(x.tech?.parts?current(x.tech):techs.get(x.tech?.demo));
 return {x,c,t:tech,n:tech?tech.name:x.n,open:tech?nameOf(tech):x.n,l:mark(tech?byName.get(nameOf(tech)):x)[1],sub:P.fail==x.n?'The clip did not load. Check that its file is in the clips folder.':c?`${c.title} by ${c.artist}`:tech?`${tech.kind}, ${tech.bpm} BPM`:'Nothing to play for this one'}}
function drawPlayer(){
 const {x,c,t,n,open,sub,l}=nowPlaying(),live=t?P.tech?.id==t.id:c&&sounding(x.n);
 $('#deck').style.setProperty('--l',l||'var(--acc)');
 $('#deck').innerHTML=`${t||c?`<button class="pl" ${t?t.sketch?`data-sketch="${esc(t.id)}"`:`data-tech="${t.id}"`:`data-clip="${esc(x.n)}"`} aria-label="${live?'Stop':'Play'} ${esc(n)}">${live?ICON.pause:ICON.play}</button>`:'<span class="pl off"></span>'}<div class="who">${open?link(open,n):`<b class="link">${esc(n)}</b>`}<span>${esc(sub)}</span></div>
 ${t?seekBar(`data-pattern="${esc(t.id)}"`,'Position in the pattern',mini(t,128)):c?seekBar(`data-seek="${x.clip}"`,'Position in the clip',wave(x.clip)):'<span></span>'}<time></time><div class="tools"><button class="ib" data-wide aria-label="Show or hide the list" title="Show or hide the list">${ICON.wide}</button><button class="ib" data-theme aria-label="Light or dark" title="Light or dark">${ICON.sun}</button></div>`;
 for(const b of $$('[data-clip],[data-tech],[data-sketch]')){const {clip,tech,sketch,label}=b.dataset,on=clip?sounding(clip):P.tech?.id==(tech||sketch);b.classList.toggle('live',on);$('.i',b).outerHTML=on?ICON.pause:ICON.play;if(label!=null)$('span',b).textContent=(on?clip?'Pause ':'Stop ':'Play ')+(clip?'clip':sketch&&!sketch.startsWith('fig:')?'sketch':'pattern')}
 cursor()}
function cursor(){
 const total=audio.duration||long(P.id)||1,done=audio.currentTime/total,pos=P.tech?P.tech.position():null,set=(s,f)=>{s.style.setProperty('--p',f);s.setAttribute('aria-valuenow',Math.round(f*100))};
 for(const s of $$('[data-seek]'))set(s,s.dataset.seek==P.id?done:0);
 // the thumbnail of the player shows at most 8 bars, or the whole of a form
 for(const s of $$('[data-pattern]')){const t=techOf(s.dataset.pattern),steps=t.sections?P.tech?.steps||1:Math.min(128,t.bars*16);set(s,pos==null||P.tech.id!=t.id?0:Math.min(1,pos%(t.sections?Infinity:steps)/steps))}
 const time=$('#deck time'),clip=$('#deck [data-seek]')?.dataset.seek;
 time.textContent=clip?clip==P.id?`${clock(audio.currentTime)} / ${clock(total)}`:clock(long(clip)):pos==null?'':`Bar ${Math.floor(pos/16)+1} of ${P.tech.steps/16}`;
 const t=byName.get(S.cur)?.tech,mine=pos!=null&&!!t&&current(t).id==P.tech.id;
 for(const r of $$('#entry .roll')){const head=$('.head',r),{left,w,steps}=r.dataset;head.setAttribute('visibility',mine?'visible':'hidden');if(mine){const px=+left+pos%steps*w;head.setAttribute('x1',px);head.setAttribute('x2',px)}}
 let bar=0;const h=t?.harmony;if(h)$$('.harm li').forEach((li,i)=>{const from=bar;bar+=h.list[i][3];li.classList.toggle('now',mine&&pos/16>=from&&pos/16<bar)})}
function seek(s,f){
 f=Math.max(0,Math.min(.999,f));
 if(s.dataset.pattern){const t=techOf(s.dataset.pattern);return playTech(t,Math.floor(f*(t.sections?notesOf(t).bars:Math.min(8,t.bars))))}
 const id=s.dataset.seek;if(P.id!=id||audio.paused)playClip((all.find(x=>x.clip==id&&x.n==S.cur)||all.find(x=>x.clip==id)).n);
 const go=()=>{audio.currentTime=f*(audio.duration||long(id));cursor()};audio.readyState?go():audio.addEventListener('loadedmetadata',go,{once:true})}
audio.ontimeupdate=cursor;audio.onplay=audio.onpause=audio.onended=drawPlayer;audio.onerror=()=>{P.fail=P.n;drawPlayer()};
function download(t,name=t.id){
 save(new Blob([midiFile(t)],{type:'audio/midi'}),name.replace(/[^\w-]+/g,'-').toLowerCase()+'.mid')}
function save(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ---------- the list ---------- */
function results(group=S.group){
 const q=key(S.q),words=q.split(/\s+/).filter(Boolean),found=all.filter(x=>(!S.lo||x.bpm>=S.lo)&&(!S.hi||x.bpm&&x.bpm<=S.hi)&&words.every(w=>x.hay.includes(w)));
 S.found=found;
 const tab=words.length?S.scope:S.tab,genre=x=>x.tab!='genres'||(!S.full||x.full&&(S.full==DEPTH[0]||guessOf(x.full,S.full.split(' ')[1])))&&(!S.heard||x.clip)&&(!S.feel||x.feel==S.feel)&&(!S.era||era(x.year)==S.era)&&(!S.land||x.full?.began?.where?.some(w=>country(w)==S.land));
 const r=found.filter(x=>(!tab||x.tab==tab)&&(!group||x.g==group)&&genre(x));
 const name=(a,b)=>a.n.localeCompare(b.n),num=y=>+(String(y).match(/\d{4}/)||[9999])[0];
 const by={name,bpm:(a,b)=>(a.bpm||999)-(b.bpm||999)||name(a,b),key:(a,b)=>(a.k||'~').localeCompare(b.k||'~')||a.bpm-b.bpm,group:(a,b)=>a.g.localeCompare(b.g)||a.bpm-b.bpm,feel:(a,b)=>(a.feel||'~').localeCompare(b.feel||'~')||a.bpm-b.bpm,year:(a,b)=>num(a.year??a.tech?.year)-num(b.year??b.tech?.year)||name(a,b)};
 if(S.sort){r.sort(by[S.sort]);if(S.desc)r.reverse()}
 else if(words.length){const rank=x=>(key(x.n)==q?8:0)+(key(x.n).startsWith(q)?4:0)+(key(x.n).includes(q)?2:0)+(x.u?0:1);r.sort((a,b)=>rank(b)-rank(a))}
 else if(tab=='genres')r.sort(name);
 return r}
const COL={ // the parts of a row: [heading, sort key, class, cell]
 play:['','','',x=>playBtn(x)],bul:['','','',bullet],name:['Name','name','',x=>`<b>${esc(x.n)}</b>`],bpm:['BPM','bpm','num',x=>`<span class="num">${x.bpm||''}</span>`],key:['Key','key','lg',x=>`<span class="lg">${x.k}</span>`],
 tempo:['BPM','bpm','',x=>`<span class="tempo"><i>${x.bpm||''}</i>${ruler(x)}</span>`],beat:['Groove','feel','lg',x=>`<span class="pre lg ${x.lent?'borrowed':''}" style="--l:${mark(x)[1]}" title="${x.beat?esc(`${x.feel}: ${x.beat.name}${x.lent?', common in the family':''}`):''}">${x.beat?fingerprint(x.beat):''}</span>`],since:['Began','year','lg num',x=>`<span class="lg num" title="${esc([span(x.full?.began),...(x.full?.began?.where||[])].filter(Boolean).join(', '))}">${x.year||''}</span>`],place:['Place','','lg',x=>`<span class="lg">${esc(x.scene.place)}</span>`],years:['1965 to 2025','year','lg',x=>`<span class="lg rule" style="--l:${mark(x)[1]}" title="${x.scene.years.join(' to ')}"><u style="left:${(x.scene.years[0]-1965)/.6}%;width:${Math.max(3,(x.scene.years[1]-x.scene.years[0])/.6)}%;opacity:1"></u></span>`],
 group:['Family','group','lg',x=>`<span class="lg">${esc(x.tab!='genres'?TAB[x.tab][1]:x.g)}</span>`],art:['','','lg',x=>`<span class="pre lg" style="--l:${mark(x)[1]}">${thumb(x)}</span>`],
 roman:['Chords','','lg',x=>`<span class="lg">${x.tech.harmony.list.map(c=>esc(c[0])).join(' ')}</span>`],by:['Maker','','lg',x=>`<span class="lg">${esc(x.tech.by)}</span>`],year:['Year','year','lg',x=>`<span class="lg">${esc(x.tech.year)}</span>`],prompt:['','','lg',x=>`<span class="lg said">${esc(x.p)}</span>`],about:['','','lg',x=>`<span class="lg">${esc(x.concept.sum)}</span>`],more:['','','lg',x=>`<span class="lg" title="${x.tech.variations?`${x.tech.variations.length} variations`:''}">${x.tech.variations?`+${x.tech.variations.length}`:''}</span>`],add:['','','',x=>addBtn(x)]};
const PATTERN=['play name more bpm art add','32px minmax(0,1fr) 28px 44px 150px 32px'];
const VIEW={genres:['play bul name tempo beat since add','32px 23px minmax(96px,1fr) 100px 86px 40px 32px'],structures:PATTERN,basslines:PATTERN,drums:PATTERN,sounds:PATTERN,
 chords:['play name roman key bpm add','32px minmax(0,1fr) minmax(0,1fr) 36px 40px 32px'],instruments:['play name by year add','32px minmax(0,1.4fr) minmax(0,1fr) 112px 32px'],scenes:['play name place years','32px minmax(0,1.3fr) minmax(0,1fr) 150px'],concepts:['play name about add','32px 212px minmax(0,1fr) 32px'],'':['play bul name bpm key group add','32px 23px minmax(0,1fr) 40px 40px 120px 32px']};
const SHORT=['play','bul','name','prompt','add']; // a short entry has its prompt in place of the tempo, the groove and the year
const SMALL={play:'38px',bul:'23px',name:'minmax(0,1fr)',bpm:'36px',tempo:'36px',add:'38px'};
const DEPTH=['In depth',...['tempo','groove','palette','origin','clip'].map(p=>`Guessed ${p}`)],FEELS=['Four-on-the-floor','Broken beat','Half-time'],ERAS=['1970s','1980s','1990s','2000s','2010s','2020s'];
// the countries where at least four genres began, the most common first
const LANDS=[...Map.groupBy(genres.flatMap(x=>[...new Set((x.full.began?.where||[]).map(country))]),w=>w)].filter(a=>a[1].length>3).sort((a,b)=>b[1].length-a[1].length).map(a=>a[0]);
const tabNow=()=>key(S.q)?S.scope:S.tab,grouped=()=>!key(S.q)&&!S.sort&&S.tab!='genres';
/** A search of the form "a vs b" offers the comparison of the two genres that it names best. */
function versus(){
 const m=S.q.match(/^(.+?)\s+vs\.?\s+(.+)$/i),best=s=>byName.get(byKey.get(key(s)))||genres.filter(x=>key(x.n).includes(key(s))).sort((a,b)=>a.n.length-b.n.length)[0],pair=m&&[best(m[1]),best(m[2])];
 return pair?.every(x=>x?.full)&&pair[0]!=pair[1]?`<a class="vs" href="${compareAt(pair.map(x=>x.n))}">${ICON.pair}${bullet(pair[0])}<span>Compare ${esc(pair[0].n)} and ${esc(pair[1].n)}</span><span class="note">Enter</span></a>`:''}
function drawRows(){
 const tab=tabNow(),names=VIEW[tab][0].split(' '),on=S.lo||S.hi||S.heard||S.full||S.feel||S.era||S.land;
 S.rows=results();
 const row=x=>`<div class="tr ${x.n==S.cur?'at':''}" data-row="${esc(x.n)}">${(tab=='genres'&&x.u?SHORT:names).map(c=>COL[c][3](x)).join('')}</div>`;
 const pair=versus();
 $('#rows').innerHTML=pair+((grouped()?[...Map.groupBy(S.rows,x=>x.g)].map(([g,xs])=>`<h3 class="group">${esc(g)}<small>${xs.length}</small></h3>${xs.map(row).join('')}`):S.rows.map(row)).join('')||pair&&' '||'<div class="empty">Nothing matches. <button class="link" data-reset>Clear the search and filters</button></div>');
 const count=$('.count');if(count)count.innerHTML=on?'<button class="link" data-reset>Clear filters</button>':'Filter';
 const head=$('.hd [data-sort=name]');if(head)head.firstChild.textContent=`Name (${S.rows.length})`;
 for(const c of $$('.filt .chip'))c.classList.toggle('on',!!(c.dataset.f=='bpm'?S.lo||S.hi:S[c.dataset.f]))}
function drawGroups(){
 const q=key(S.q),tab=tabNow(),every=results(''),sets=[...Map.groupBy(every,x=>x.g)],deep=a=>a[1].some(x=>x.full);if(q||tab=='genres')sets.sort((a,b)=>deep(b)-deep(a)||b[1].length-a[1].length);
 $('#tabs').innerHTML=TABS.map(([id,label,,,gap])=>`<button data-tab="${id}" class="${gap?'gap':''}" aria-pressed="${id==tab}">${label}${q?`<small>${S.found.filter(x=>x.tab==id).length}</small>`:''}</button>`).join('');
 $('#groups').innerHTML=`<button class="plain" data-group="" aria-pressed="${!S.group}"><span>All</span><small>${every.length}</small></button>`+sets.map(([g,xs])=>{const fam=xs[0].tab=='genres'||q;return `<button data-group="${esc(g)}" aria-pressed="${S.group==g}">${fam?bullet(xs[0]):''}<span ${fam?'':'style="padding-left:8px"'}>${esc(g)}</span><small>${xs.length}</small></button>`}).join('')+`<button class="plain about" data-about><span>${Math.round(100*Object.values(D.status.coverage).reduce((n,c)=>n+c[0],0)/genres.length/FIELDS.length)}% of fields sourced</span></button>`}
function list(){
 const q=key(S.q),tab=tabNow(),[cols,widths]=VIEW[tab],names=cols.split(' '),filt=tab=='genres'&&!q;
 const opt=(all,a,v)=>`<option value="">${all}</option>${a.map(o=>`<option ${o==v?'selected':''}>${o}</option>`).join('')}`;
 const head=names.map(c=>{const [l,s,cl]=COL[c];return s?`<button class="${cl}" data-sort="${s}" aria-pressed="${S.sort==s}">${l}${S.sort==s?ICON.up.replace('"i"',`"i ${S.desc?'dn':''}"`):''}</button>`:`<span class="${cl}">${l}</span>`}).join('');
 $('#table').style.cssText=`--cols:${widths};--small:${names.filter(c=>SMALL[c]).map(c=>SMALL[c]).join(' ')};--top:${filt?38:0}px`;
 $('#table').innerHTML=`${filt?`<div class="filt"><span class="count"></span>
 <label class="chip" data-f="bpm"><input id="lo" inputmode="numeric" placeholder="60" aria-label="Lowest BPM" maxlength="3" value="${S.lo||''}">to<input id="hi" inputmode="numeric" placeholder="200" aria-label="Highest BPM" maxlength="3" value="${S.hi||''}">BPM</label>
 <label class="chip" data-f="feel"><select id="feel" aria-label="Groove">${opt('Groove',FEELS,S.feel)}</select></label>
 <label class="chip" data-f="era"><select id="era" aria-label="Decade of origin">${opt('Began',ERAS,S.era)}</select></label>
 <label class="chip" data-f="land"><select id="land" aria-label="Country of origin">${opt('Place',LANDS,S.land)}</select></label>
 <label class="chip" data-f="full" title="Only genres with researched facts, or those where a part is a guess"><select id="full" aria-label="Researched facts">${opt('Facts',DEPTH,S.full)}</select></label><label class="chip" data-f="heard"><input id="heard" type="checkbox" ${S.heard?'checked':''}>Clip</label></div>`:''}<div class="tr hd">${head}</div><div id="rows"></div>`;
 drawGroups();drawRows()}

/* ---------- sources ---------- */
/** A source gets its number at its first use. A use can open the page at the words that support the fact. */
function citer(){
 const ids=[];
 return [ids,(s,words)=>{const ss=[].concat(s||[]);return ss.length?`<cite>${ss.map(s=>{if(!ids.includes(s))ids.push(s);return `<a href="${esc(D.sources[s].url+(words&&s==ss[0]?'#:~:text='+encodeURIComponent(words).replace(/-/g,'%2D'):''))}" target="_blank" rel="noopener" title="${esc(D.sources[s].title)}">${ids.indexOf(s)+1}</a>`}).join('')}</cite>`:''}]}
const sourced=(ids,r)=>ids.length?[...r,['Sources',`<ol>${ids.map(s=>`<li>${out(D.sources[s].url,D.sources[s].title)}</li>`).join('')}</ol>`]]:r;
const facts=(a,cite)=>a.map(([t,s,w])=>`<p>${esc(t)}${cite(s,w)}</p>`).join('');
const said=(a,cite)=>bullets(a.map(([t,s,w])=>esc(t)+cite(s,w))),who=(a,cite)=>`<dl class="who2">${a.map(([n,t,s,w])=>`<dt>${byName.has(n)?link(n):esc(n)}</dt><dd>${esc(t)}${cite(s,w)}</dd>`).join('')}</dl>`;
const events=(a,cite)=>`<ol class="tl">${a.map(([y,t,s,w,own])=>`<li class="${own?'own':''}"><time>${y}</time><span>${own?t:esc(t)+cite(s,w)}</span></li>`).join('')}</ol>`;

/* ---------- a genre, read four ways ---------- */
const LENS=[['sound','Sound'],['make','Make'],['history','History'],['relations','Relations']];
const naming=e=>D.short.filter(w=>items(w.p).some(t=>byKey.get(key(t))==e.name)); // the short entries whose prompt names a genre
function soundLens(x,cite){
 const e=x.full,c=clips.get(e.clip),named=naming(e);
 return [['What it is',facts(e.definition,cite)],
  ['Prompt',`${guess(e,'prompt',`<p class="prompt">${esc(e.prompt)}${tested(e)?' <span class="tag">Tested prompt</span>':''}</p>${judge('prompt:'+e.name,'I heard a take: it fits','A take does not fit')}`)}${(e.prompts||[]).map(o=>`<h4>Shorter prompt${o.n==e.name?'':`, as ${esc(o.n)}`}</h4><p>${esc(o.p)}. ${samples(o.u)}</p>`).join('')}${named.length?note(`Named in the prompts of ${named.map(w=>link(w.n)).join(', ')}`):''}`],
  ['Character',kv([['Tempo',guessed(e,'tempo',cite,`<p>The prompt uses ${x.bpm} BPM.</p>`)],['Groove',guessed(e,'groove',cite)],['Palette',guessed(e,'palette',cite)]])],
  ['Reference tracks',bullets(e.references.map(t=>`<b>${out(t.url,`${t.artist}: ${t.title}`)}</b>${t.year?`, ${t.year}`:''}${t.origin?' <span class="tag">Landmark</span>':''}<br>${esc(t.why)}${cite(t.cite)}<br><button class="btn sm" data-embed="${esc(new URL(t.url).searchParams.get('v'))}" aria-label="${esc(`Play ${t.artist}: ${t.title} here`)}">Play here</button>`))+note(`Copyrighted records, linked or played from YouTube and not copied. Each one starts at the beginning. ${esc(e.refNote||'')}`)],
  ['Listen',guess(e,'clip',c?`${kitRow(x,`${c.title} by ${c.artist}${c.year?`, ${c.year}`:''}`)}${note(`${c.made?'Generated audio, not a released record':`${out(c.licenseUrl,c.license)}. Source: ${out(c.source,c.itemTitle)}`}. ${c.licenseNote?esc(c.licenseNote)+' ':''}${esc(c.evidence)} ${c.tempoEstimate?`A script estimated ${c.tempoEstimate} BPM. `:''}${verdict('clip:'+c.id)?'':'Nobody has checked this clip by ear.'}${e.clipNote?` ${esc(e.clipNote)}`:''}`)}${judge('clip:'+c.id,'The clip fits the genre','It does not fit')}`:note(esc(e.clipNote||'No clip is saved for this genre.')))]]}
/** The measured numbers of a genre, else those of a style that its entry names as a parent: [numbers, that parent]. */
const measured=(table,x)=>{const n=[x.n,...x.parents].find(n=>table[n]);return n?[table[n],n==x.n?'':n]:null};
const middle=([mid,lo,hi],unit='')=>`${mid}${unit}<small>${lo} to ${hi}</small>`;
/** Tempo and keys counted on records of the genre itself. */
function counted(x,cite){
 const m=D.measured[x.n];if(!m)return '';
 return `<h4>Measured on released tracks</h4>${m.tempo?`<p>Median ${m.tempo.bpm[0]} BPM, the middle half ${m.tempo.bpm[1]} to ${m.tempo.bpm[2]}, on ${m.tempo.n} tracks${m.tempo.set=='raveform'?` from DJ mixes.${cite('x-raveform')}`:`.${cite('x-gs-tempo')} Listeners had reported a wrong tempo in the shop for these tracks, so they are no fair sample.`}</p>`:''}${m.mode?`<p>${m.mode.minor}% of ${m.mode.n} tracks with a hand-labelled key are in minor.${cite('x-gs-key')}</p>`:''}`}
function makeLens(x,cite){
 const e=x.full,sk=sketchOf(x),craft=e.deep?.craft,form=measured(Object.fromEntries(Object.entries(D.measured).filter(m=>m[1].form).map(([n,m])=>[n,m.form])),x),loud=measured(D.loudness,x),of=n=>n?` <span class="tag">${esc(n)}, a parent</span>`:'';
 const rows=tab=>{const own=e.techniques.map(i=>techs.get(i)).filter(t=>t.tab==tab),more=own.length>1?[]:staples(e.family,tab).filter(t=>!own.includes(t)&&fits(t,x.bpm)).slice(0,3-own.length),draw=a=>a.map(t=>kitRow(byName.get(t.name),about(t))).join('');
  return draw(own)+(more.length?note(`Common in ${esc(e.family)}`)+draw(more):'')};
 const kit=(...tabs)=>tabs.map(rows).join('')||note('No pattern is linked to this genre yet.');
 return [['',`${sketchView(sk,Object.fromEntries(LAYERS.map(([tab])=>[tab,offers(x,tab)])),'Sketch')}${guess(e,'sketch',note('One pattern per layer, played in the tempo and key of the prompt. No source says that these parts belong to one record.'))}`],
  ['1. Tempo and key',`<p>${x.bpm} BPM${x.k?`, ${keyName(sk.pc,x.k.endsWith('m'))}`:''}. <span class="tag">From the prompt</span></p>${numbers(x.bpm,sk.pc)}${note(`A quarter note lasts 60,000 / BPM ms.${cite('x-sos-delay','ms = 60,000')} The pitches are equal temperament with A4 at 440 Hz.`)}${counted(x,cite)}`],
  ['2. Drums',kit('drums')],['3. Bass',kit('basslines')],['4. Chords',kit('chords')],['5. Sounds and instruments',`${craft?`${said(craft,cite)}<h4>In the toolkit</h4>`:''}${kit('sounds','instruments')}`],
  ['6. Arrangement',`${guess(e,'form',`<ol class="form">${e.structure.map(([n,b,w])=>`<li style="--b:${b}"><i></i><b>${esc(n)}</b><span>${b} bars</span><p>${esc(w)}</p></li>`).join('')}</ol>${note(esc(e.structureNote))}`)}
   ${form?`<h4>Measured on released tracks${of(form[1])}</h4><dl class="nums">${[['Intro','intro'],['Build-up','build'],['First drop at bar','dropAt'],['First drop','drop'],['Breakdown','breakdown'],['Outro','outro'],['Whole track','track']].map(([l,k])=>`<div><dt>${l}</dt><dd>${middle(form[0][k],k=='dropAt'?'':' bars')}</dd></div>`).join('')}</dl>
   ${note(`Median and middle half of ${form[0].n} tracks from DJ mixes.${cite('x-raveform')} “Drop” there means the main section of a track.`)}`:''}`],
  ...(loud?[['7. Loudness',`<dl class="nums"><div><dt>Median</dt><dd>${loud[0][0].toFixed(1)} LUFS<small>${loud[0][1].toFixed(1)} to ${loud[0][2].toFixed(1)}</small></dd></div></dl>${of(loud[1])}${note(`Integrated loudness of ${loud[0][3]} shop previews tagged ${esc(loud[0][4])}.${cite('x-mixgraph')} A preview is the loud part of a track. Read the number as the level of releases, not as a target.`)}`]]:[])]}
function historyLens(x,cite){
 const e=x.full,g=e.deep,by=n=>byName.get(n);
 // dated facts that the data already holds about this genre and the genres next to it
 const own=[...(x.year?[[x.year,`<b>${esc(x.n)}</b> begins${e.began.from<e.began.to?`, between ${e.began.from} and ${e.began.to}`:''}.`]]:[]),...x.parents.map(by).filter(p=>p?.year&&p.year<=(x.year||9999)).map(p=>[p.year,`${link(p.n)}, which it came from`]),
  ...x.kids.map(by).filter(k=>k?.year>=x.year).sort((a,b)=>a.year-b.year).slice(0,8).map(k=>[k.year,`${link(k.n)} follows`]),...e.references.filter(r=>r.origin).map(r=>[r.year,`Landmark record: ${esc(r.artist)}, “${esc(r.title)}”`])].map(([y,t])=>[y,t,,,true]);
 const rows=[...(g?.events||[]),...own].sort((a,b)=>a[0]-b[0]);
 return [['Origin',`${e.began?`<p><b>${[span(e.began),e.began.where?.map(esc).join('; ')].filter(Boolean).join('. ')}.</b>${cite(e.began.cite,e.began.words)}</p>`:''}${guessed(e,'origin',cite)}`],
  ['Timeline',rows.length?`${events(rows,cite)}${note('Grey rows come from the entries of this reference: the year each genre began, or the middle of its range, and the landmark records. A row whose year contradicts the lineage is left out.')}`:note('No year is recorded for this genre.')],
  ...(g?[['People','people'],['Labels','labels'],['Places','places']].filter(a=>g[a[1]]?.length).map(([l,k])=>[l,who(g[k],cite)]):[]),...(scenesOf(x.n).length?[['Scenes',scenesOf(x.n).map(s=>kitRow(byName.get(s.name),s.place)).join('')]]:[])]}
/** The genres to compare a genre with: its parents, what it led to, those that share a parent, and its family within 6 BPM. */
function nearby(x){
 const sib=new Set(x.parents.flatMap(p=>[...(kidsOf.get(p)||[])])),tie=o=>x.parents.includes(o.n)?'parent':x.kids.includes(o.n)?'child':sib.has(o.n)?'shares a parent':o.g==x.g&&Math.abs(o.bpm-x.bpm)<=6?'same family':'';
 return genres.filter(o=>o!=x&&tie(o)).map(o=>[({parent:4,child:4,'shares a parent':2,'same family':1})[tie(o)]+(o.g==x.g?1:0)-Math.abs(o.bpm-x.bpm)/20,o,tie(o)]).sort((a,b)=>b[0]-a[0]).slice(0,6)}
const NAMED={everynoise:'Every Noise at Once',ishkur:'Ishkur’s Guide',lsa:'London Sound Academy',musicbrainz:'MusicBrainz',wikidata:'Wikidata','wikipedia-category':'Wikipedia categories','wikipedia-list':'Wikipedia’s list',edmprod:'EDMProd',melodigging:'Melodigging'};
function relationsLens(x,cite){
 const e=x.full,cap=S.more?999:7,byYear=a=>[...a].sort((p,q)=>(byName.get(p)?.year||9999)-(byName.get(q)?.year||9999));
 const col=(label,names)=>`<h4>${label}</h4><ul>${names.length?byYear(names).slice(0,cap).map(n=>`<li>${node(n)}</li>`).join(''):'<li class="note">None listed in the sources</li>'}${names.length>cap?`<li><button class="link" data-more>and ${names.length-cap} more</button></li>`:''}</ul>`;
 const names=[x.n,...e.synonyms].filter(s=>s.length>4).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),re=new RegExp(`\\b(${names.join('|')})\\b`,'i');
 const named=names.length?genres.filter(o=>o!=x&&!x.parents.includes(o.n)&&!x.kids.includes(o.n)&&re.test(FIELDS.flatMap(k=>o.full[k].map(f=>f[0])).join(' '))):[];
 const byPrompt=naming(e),lists=e.lists;
 return [['Lineage',`<div class="lin">${col('Came from',x.parents)}<div class="me">${ICON.flow}<b>${esc(x.n)}</b>${ICON.flow}</div>${col('Led to, or includes',x.kids)}</div>${note(`Source${cite(e.lineageCite)}. “Led to” also lists each genre whose own entry names this one as a parent. A name without a bullet has no entry here. <a class="link" href="#map=${encodeURIComponent(x.n)}">Show it on the map</a>`)}`],
  ['Close to',`<div class="near">${nearby(x).map(([,o,tie])=>`${node(o.n,true)}<span class="pre ${o.lent?'borrowed':''}" style="--l:${mark(o)[1]}">${o.beat?fingerprint(o.beat):''}</span><span class="num">${tie}, ${o.bpm==x.bpm?'same tempo':`${o.bpm>x.bpm?'+':'−'}${Math.abs(o.bpm-x.bpm)} BPM`}</span><a class="btn sm" href="${compareAt([x.n,o.n])}">Compare</a>`).join('')}</div>${note('Chosen by a rule: lineage first, then the same family at a tempo within 6 BPM.')}`],
  ...(named.length?[['Named in other entries',`${flow(named.slice(0,14).map(o=>link(o.n)))}${note(`${named.length} ${named.length==1?'entry names':'entries name'} this genre in ${named.length==1?'its':'their'} text without a lineage link.`)}`]]:[]),
  ['Names',`<p>${e.synonyms.length?`Also written ${e.synonyms.map(esc).join(', ')}.`:'No other name is recorded.'}</p>${lists.length?note(`${lists.length} of the source lists name it: ${lists.map(s=>NAMED[s]||s).join(', ')}.`):''}${byPrompt.length?note(`${byPrompt.length} short ${byPrompt.length==1?'entry names':'entries name'} it in the prompt: ${byPrompt.map(w=>link(w.n)).join(', ')}`):''}`]]}
const GENRE={sound:soundLens,make:makeLens,history:historyLens,relations:relationsLens};

/* ---------- a short entry ---------- */
const samples=u=>u.map((id,i)=>out(`https://suno.com/song/${id}`,`Sample ${i+1}`)).join(', ');
const STAT={real:'Real genre',coin:'Coined name',unsure:'Unverified'},alias=new Map(Object.entries(D.mock.genres).flatMap(([k,g])=>[k,...g.also].map(a=>[key(a),k])));
const side=a=>a.length?a.map(genre).join(', '):'<em>None listed in the source</em>',line=(from,to)=>`<dl class="kv"><dt>Came from</dt><dd>${side(from)}</dd><dt>Led to, or includes</dt><dd>${side(to)}</dd></dl>`;
// lineage of a real genre that a prompt names, summarised from Wikipedia
const lineage=k=>{const g=D.mock.genres[k];return `<p>${esc(g.def)}</p><p>${esc(g.when)}</p>${line(g.from,g.to)}${note(`Source: ${out(`https://en.wikipedia.org/wiki/${encodeURIComponent(g.page.replace(/ /g,'_'))}`,'Wikipedia')}`)}`};
function shortParts(x){
 const mine=new Set(items(x.p).map(key)),near=all.filter(o=>o.u&&o!=x).map(o=>[items(o.p).filter(t=>mine.has(key(t))).length+(o.g==x.g?.1:0),o]).filter(a=>a[0]>=1).sort((a,b)=>b[0]-a[0]).slice(0,10);
 const m=D.mock.notes[x.n],s=D.soundNotes[x.n],named=[...new Set(items(x.p).map(t=>alias.get(key(t))).filter(Boolean))],reading=note('Read from the prompt, not from a source.');
 return [['Listen',`<p>${samples(x.u)}</p>`],
  ...(m||s?[['How it sounds',`<p><b>${m?STAT[m.status]:STAT.coin}.</b> ${m?esc(m.why):'No source in the genre inventory uses this name.'}</p>${m?kv([['Overall','sound'],['Tempo','bpm'],['Groove','groove'],['Sounds','kit'],['Mood','mood'],['Try it with','with']].map(([l,k])=>[l,esc(m[k])])):`<p>${esc(s)}</p>`}${reading}`]]:[]),
  ['Words in the prompt',flow(items(x.p).map(genre))],...named.map(k=>[k,lineage(k)]),...(near.length?[['Shares words with',flow(near.map(a=>link(a[1].n)))]]:[])]}

// the values of the voices fill the recipe, so the text and the player cannot differ
const fill=(t,s)=>s.replace(/\{(\w+)(?:\.(\w+))?\}/g,(m,a,b)=>b?t.voices[a][b]:a=='accent'?ACCENT:t[a]);
const drawing=(steps,left,w,W,H,label,body)=>`<div class="roll" data-steps="${steps}" data-left="${left}" data-w="${w}"><svg width="${W}" height="${H}" role="img" aria-label="${esc(label)}">${body}<line class="head" y1="0" y2="${H}" visibility="hidden"/></svg></div>`;
// the width in px that a drawing has next to its labels
const room=()=>Math.max(280,Math.min(740,$('#entry').clientWidth-(innerWidth>900?106:86)));
/** A grid for one part, with a lane per pitch. A drum hit is as tall as it is loud. A melodic part has a lane of its loudness below, with the accents marked, and a bar that runs into the next one is a slide. */
function rollView(name,notes,steps){
 const drum=DRUMS[name],pitches=[...new Set(notes.map(n=>n[2]))].sort((a,b)=>b-a),left=52,w=Math.max(4.5,Math.min(30,room()/steps)),h=drum?17:14,loud=drum?0:22,W=left+steps*w,H=pitches.length*h+loud;
 let s='';for(let i=0;i<=steps;i+=steps>64?16:4)s+=`<line x1="${left+i*w}" x2="${left+i*w}" y1="0" y2="${H}" opacity="${i%16?.25:.7}"/>`;
 pitches.forEach((p,i)=>s+=`<text x="0" y="${i*h+h/2+4}">${drum?i?'':esc(name):pitchName(p)}</text>`);
 if(loud)s+=`<text x="0" y="${H-5}">accent</text>`+notes.map(([start,,,vel])=>`<rect class="${vel>=ACCENT?'acc':'vel'}" x="${left+start*w+1}" y="${(H-vel/127*18).toFixed(1)}" width="${Math.max(w*.5,2).toFixed(1)}" height="${(vel/127*18).toFixed(1)}"/>`).join('');
 for(const [start,dur,p,vel] of notes)s+=`<rect x="${left+start*w+1}" y="${(pitches.indexOf(p)*h+1.5+(drum?(h-3)*(1-vel/127):0)).toFixed(1)}" width="${Math.max(dur*w-2,2)}" height="${((h-3)*(drum?vel/127:1)).toFixed(1)}" rx="2" opacity="${(.3+.7*(vel/127)**2).toFixed(2)}"><title>${drum?esc(name):pitchName(p)}, step ${start+1}, velocity ${vel}</title></rect>`;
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
 return `<ol class="harm form">${list.map(([roman,up,suffix,b])=>`<li style="--b:${b}"><b>${names[(k+up)%12]}${esc(suffix)}</b><span>${esc(roman)}${b==1?'':`, ${b} bars`}</span></li>`).join('')}</ol>
 <div class="keys" role="group" aria-label="Key">${Array.from({length:12},(_,i)=>`<button data-key="${i}" aria-pressed="${i==k%12}">${spell(i,mode)[i]}${mode=='minor'?'m':''}</button>`).join('')}</div>`}
// the variation of a technique that its entry shows
const current=t=>techs.get(S.shown[t.base]||t.base);
const variationRow=(o,{name,sum},on)=>`<div class="kit var ${on?'on':''}"><button class="pl" data-tech="${o.id}" aria-label="Play ${esc(o.name)}">${ICON.play}</button><button data-show="${o.id}" aria-pressed="${on}"><b>${esc(name)}</b><small>${esc(sum)}</small></button><span class="pre" style="--l:${TAB[o.tab][3]}">${mini(o,Math.min(64,o.bars*16))}</span></div>`;
function techParts(t,cite){
 const used=usedIn(t),demo=techs.get(t.demo),r=[];
 if(t.parts){
  const v=tuned(current(t)),names=Object.keys(v.parts),loop=n=>Math.ceil(Math.max(...v.parts[n].map(x=>x[0]+x[1]))/16)*16;
  if(t.harmony)r.push(['Chords',harmonyView(v)]);
  let at=0;
  if(t.sections)r.push(['Arrangement',formView(t)+note('Click a section to play from it.')+kv(t.sections.map(([n,len,on])=>{const from=at;at+=len;return [n,`<button class="link" data-from="${from}">Bars ${from+1} to ${at}</button> ${esc(on.join(', '))}`]}))]);
  r.push([t.sections?'Loops':'Pattern',names.map(n=>rollView(n,v.parts[n],t.sections?loop(n):v.bars*16)).join('')+kitPick(v)]);
  if(t.variations)r.push(['Variations',`<div class="vars">${family(t).map((o,i)=>variationRow(o,i?t.variations[i-1]:{name:'The basic pattern',sum:t.summary},o==current(t))).join('')}</div>${note('Each is a template written for this reference. Pick one to draw it above, or play it.')}`])}
 if(t.parts&&!t.sections)r.push(['Your ear',judge('pattern:'+current(t).id,'It sounds right','It sounds wrong')+note(`About ${esc(current(t).name)}. Nobody else has judged the sound of these patterns.`)]);
 if(demo)r.push(['Hear the sound',kitRow(byName.get(demo.name),demo.summary)]);
 const told=['Background',bullets(t.facts.map(([f,s])=>esc(f)+cite(s)))],how=[t.parts?'Recipe':'Get the sound',recipeView(current(t))],ideas=D.concepts.filter(c=>c.see.includes(t.id));
 r.push(...(t.parts?[how,told]:[told,how]));
 if(ideas.length)r.push(['The idea behind it',ideas.map(c=>kitRow(byName.get(c.name),c.sum)).join('')]);
 if(t.heard?.length)r.push(['On record',bullets(t.heard.map(([a,n,s])=>`${esc(a)}: <b>${esc(n)}</b>${cite(s)}`))]);
 if(used.length)r.push(['Used in',flow(used.map(e=>link(e.name)))]);
 const like=t.similar.length?t.similar.map(([id,why])=>[techs.get(id),why]):D.techniques.filter(o=>o.tab==t.tab&&o.kind==t.kind&&o!=t).map(o=>[o,o.year]);
 if(like.length)r.push(['Similar',like.map(([o,why])=>kitRow(byName.get(o.name),why||about(o))).join('')]);
 const heard=[...new Map(used.filter(e=>e.clip).map(e=>[e.clip,e])).values()].slice(0,4);
 if(heard.length)r.push(['Clips of these genres',note('Nobody has listened for the technique yet, so no timestamp is marked.')+heard.map(e=>kitRow(byName.get(e.name),`${clips.get(e.clip).title} by ${clips.get(e.clip).artist}`)).join('')]);
 return r}

/* ---------- the entry ---------- */
const back=`<button class="back" data-back>${ICON.left}List</button>`;
const secs=r=>r.map(([h,b],i)=>`<section class="sec" id="s${i}">${h?`<h3>${esc(h)}</h3>`:''}${b}</section>`).join('');
const toc=r=>`<nav class="toc" aria-label="In this entry">${r.map(([h],i)=>`<button data-jump="${i}">${esc(h)}</button>`).join('')}</nav>`;
function drawLens(){
 const x=byName.get(S.cur),[ids,cite]=citer();
 $('#lens').innerHTML=secs(sourced(ids,GENRE[S.lens](x,cite)));
 for(const b of $$('.lens button'))b.setAttribute('aria-selected',b.dataset.lens==S.lens);
 drawPlayer()}
function drawGenre(x){
 const e=x.full,ev=evidence(e),n=s=>ev.filter(a=>a[1]==s).length;
 sketchOf(x);
 $('#entry').innerHTML=`${back}<h2>${esc(x.n)}</h2><p class="sub">${esc(x.g)}${e.synonyms.length?`. Also written ${e.synonyms.map(esc).join(', ')}`:''}</p>${vitals(x)}
 <div class="acts">${x.clip?`<button class="btn main" data-clip="${esc(x.n)}" data-label>${ICON.play}<span>Play clip</span></button>`:''}<button class="btn ${x.clip?'':'main'}" data-sketch="sketch:${esc(x.n)}" data-label>${ICON.play}<span>Play sketch</span></button>${addBtn(x,1)}</div>
 <p class="note" style="margin-top:10px">${meter(e)}${n('sourced')} of 5 sound fields sourced${n('template')?`, ${n('template')} written as ${n('template')==1?'a template':'templates'}`:''}${n('silent')?`, ${n('silent')} with no source`:''}. ${x.clip?`Clip ${{fits:'fits',off:'does not fit'}[verdict('clip:'+x.clip)]||'unheard'}. `:''}Prompt ${tested(e)?'tested':'untested'}.</p>
 <nav class="lens" role="tablist" aria-label="Ways to read this genre">${LENS.map(([id,label],i)=>`<button role="tab" data-lens="${id}">${label}<kbd>${i+1}</kbd></button>`).join('')}</nav><div id="lens"></div>`;
 drawLens()}
function drawEntry(x){
 const t=x.tech,[,l]=mark(x);
 $('#entry').style.setProperty('--l',l);
 if(x.full)return drawGenre(x);
 const [ids,cite]=citer(),c=x.concept||x.scene,r=sourced(ids,t?techParts(t,cite):x.concept?conceptParts(c,cite):x.scene?sceneParts(c,cite):shortParts(x));
 const kind=x.scene?`Scene. ${c.place}`:t||c?`${TAB[x.tab][1]}: ${x.g}`:`${x.g}. Short entry`;
 $('#entry').innerHTML=`${back}<h2>${esc(x.n)}</h2><p class="sub">${x.bpm||x.k?`<b>${[x.bpm?`${t?current(t).bpm:x.bpm} BPM`:'',x.k].filter(Boolean).join(', ')}</b> `:''}${t?.by?`<b>${esc(t.by)}, ${esc(t.year)}</b> `:t?.year?`<b>${esc(t.year)}</b> `:''}${esc(kind)}</p>${t||c?`<p class="prompt">${esc(t?t.summary:c.sum||c.summary)}</p>`:''}
 ${x.scene?'':`<p class="prompt">${esc(x.p)}${t||c?` <span class="tag">${t?.tested?'Tested':'Untested'} prompt words</span>`:''}</p>`}
 <div class="acts">${t?.parts?`<button class="btn main" data-tech="${current(t).id}" data-label>${ICON.play}<span>Play pattern</span></button>`:''}${x.scene?x.plays?`<button class="btn main" data-clip="${esc(x.plays)}" data-label>${ICON.play}<span>Play clip</span></button><span class="note">${esc(x.plays)}</span>`:'':addBtn(x,1)}${t?.parts?`<button class="btn" data-midi="${current(t).id}">${ICON.down}Download MIDI</button>`:''}</div>
 ${toc(r)}${secs(r)}`}
/** A place and a period, with its events, people and the genres that came out of it. */
function sceneParts(s,cite){
 return [['Timeline',events(s.events,cite)],['Genres',`<div class="flow">${s.genres.map(n=>node(n)).join('')}</div>`],...[['People','people'],['Labels','labels'],['Places','places']].filter(([,k])=>s[k].length).map(([l,k])=>[l,who(s[k],cite)]),
  ...(s.sound.length?[['Sound and machines',`${said(s.sound,cite)}${s.gear.map(id=>kitRow(byName.get(techs.get(id).name),techs.get(id).year)).join('')}`]]:[]),
  ['Other scenes of that time',D.scenes.filter(o=>o!=s&&o.years[0]<=s.years[1]&&o.years[1]>=s.years[0]).map(o=>kitRow(byName.get(o.name),o.place)).join('')||note('None in this reference.')]]}
function drawTag(t){
 const on=D.short.filter(w=>items(w.p).some(i=>key(i)==key(t))),k=alias.get(key(t));
 $('#entry').innerHTML=`${back}<h2>${esc(k||t)}</h2>${secs([...(k?[['Lineage',lineage(k)]]:[['About',`<p>No page for “${esc(t)}” yet. It may be a genre, an instrument or a production term.</p>`]]),['In the prompts of',`${note(`${on.length} ${on.length==1?'genre uses':'genres use'} it in the prompt.`)}${flow(on.map(w=>link(w.n)))}`]])}`}

/* ---------- moving around ---------- */
const refresh=()=>{list();drawPlayer()},home=()=>$('#table .at')?.scrollIntoView({block:'nearest'});
// the address holds what is open: #entry=Name&lens=make or #tag=word
function route(){
 const h=Object.fromEntries(location.hash.slice(1).split('&').filter(Boolean).map(s=>s.split('=')).map(([k,v])=>[k,decodeURIComponent(v||'')])),x=byName.get(h.entry);
 const names=(h.compare||'').split('|').filter(n=>byName.get(n)?.full).slice(0,3),was=S.screen;
 S.screen=names.length>1?'compare':'map' in h?'map':'';
 document.body.classList.toggle('reading',!!(h.entry||h.tag||'about' in h));document.body.classList.toggle('full',!!S.screen);
 if(S.screen=='compare')S.cur=names[0];else if(S.screen&&byName.get(h.map)?.full)S.cur=h.map;
 $('#mapbtn').innerHTML=S.screen?`${ICON.list}List`:`${ICON.map}Map`;$('#mapbtn').href=S.screen?address(S.cur||'Acid house'):'#map';
 if(S.screen!=was)$('#screen').innerHTML='';
 if(S.screen=='compare'){S.pair=names;drawCompare(names);$('#screen').scrollTop=0;return drawPlayer()}
 if(S.screen=='map'){drawMap(h.map);return drawPlayer()}
 if(LENS.some(l=>l[0]==h.lens))S.lens=h.lens;
 if(h.tag){S.cur='';drawTag(h.tag)}
 else if('about' in h){S.cur='';drawAbout()}
 else{
  if(x)S.cur=x.n;const item=byName.get(S.cur)||byName.get('Acid house');S.cur=item.n;drawEntry(item);
  if(h.entry&&!S.rows.includes(item)){S.q=$('#q').value='';S.scope=S.group=S.sort='';S.tab=item.tab;S.rows=results();if(!S.rows.includes(item))reset();list()}}
 for(const r of $$('#table [data-row]'))r.classList.toggle('at',r.dataset.row==S.cur);
 $('#entry').scrollTop=0;home();drawPlayer()}
const address=n=>`#entry=${encodeURIComponent(n)}${byName.get(n)?.full&&S.lens!='sound'?'&lens='+S.lens:''}`;
function open(n,replace){const h=S.screen=='map'&&byName.get(n)?.full?'#map='+encodeURIComponent(n):address(n);if(location.hash==h)return route();if(replace){history.replaceState(null,'',h);route()}else location.hash=h}
function reset(){S.q=S.scope=S.group=S.sort=S.feel=S.era=S.land=S.full='';S.lo=S.hi=0;S.heard=false;$('#q').value=''}
/** Draws a part of the open entry again and keeps its place. */
function keep(draw){const y=$('#entry').scrollTop;draw();$('#entry').scrollTop=y}
function look(lens){S.lens=lens;history.replaceState(null,'',address(S.cur));drawLens();$('#entry').scrollTop=Math.min($('#entry').scrollTop,$('.lens').offsetTop-8)}
/** Shows a variation in the open entry, when it belongs there. */
function show(id){
 const t=techs.get(id);if(S.shown[t.base]==id||t.base==id&&!S.shown[t.base])return;
 S.shown[t.base]=id;if(byName.get(S.cur)?.tech?.id==t.base)keep(()=>{drawEntry(byName.get(S.cur));drawPlayer()})}
/** Starts the bar again when a layer gets other notes. */
const again=id=>{if(P.tech?.id==id)playTech(techOf(id),Math.floor(P.tech.position()/16))};

document.addEventListener('click',e=>{
 const s=e.target.closest('.seek');if(s){const r=s.getBoundingClientRect();return seek(s,(e.clientX-r.left)/r.width)}
 if($('#card'))$('#card').hidden=true;
 if(e.target.dataset?.g)return location.hash='map='+(e.target.dataset.g==M.at?'':encodeURIComponent(e.target.dataset.g));
 const b=e.target.closest('button,[data-row],.hitbox');if(!b)return;const d=b.dataset,sk=sketches[b.closest('.sk')?.dataset.sk];
 if(d.clip)playClip(d.clip);else if(d.tech){show(d.tech);playTech(techOf(d.tech))}else if(d.show){show(d.show);if(P.tech&&techs.get(P.tech.id)?.base==techs.get(d.show).base&&P.tech.id!=d.show)playTech(techOf(d.show),Math.floor(P.tech.position()/16)%techs.get(d.show).bars)}
 else if(d.sketch)playTech(techOf(d.sketch));else if(d.toggle)toggle(d.toggle);else if(d.open)open(d.open);else if(d.row)open(d.row);
 else if(d.skmidi)download(sketches[d.skmidi],sketches[d.skmidi].name);
 else if(d.mute){const names=sk.layer[d.mute]||[],off=names.every(n=>sk.muted.has(n));for(const n of names)off?sk.muted.delete(n):sk.muted.add(n);b.setAttribute('aria-pressed',off);b.closest('.lay').classList.toggle('off',!off)}
 else if(d.move){const [i,by]=d.move.split(',').map(Number);[S.blend[i],S.blend[i+by]]=[S.blend[i+by],S.blend[i]];drawBlend();drawPlayer()}
 else if(d.tag)location.hash='tag='+encodeURIComponent(d.tag);
 else if(d.from)playTech(techOf(current(byName.get(S.cur).tech).id),+d.from);
 else if(d.sweep)sweep(b);else if('restore' in d)restore(b);
 else if(d.set){const id=b.closest('[data-fig]').dataset.fig;turn(id,{...FIGURES[id].sets[d.set][1]},'',true)}
 else if(d.key){S.key=+d.key;const t=current(byName.get(S.cur).tech),bar=P.tech?.id==t.id?Math.floor(P.tech.position()/16):null,y=$('#entry').scrollTop;drawEntry(byName.get(S.cur));$('#entry').scrollTop=y;bar==null?drawPlayer():playTech(techOf(t.id),bar);$(`[data-key="${d.key}"]`).focus()}
 else if(d.midi)download(tuned(techs.get(d.midi)));
 else if(d.lens)look(d.lens);
 else if(d.jump)$('#s'+d.jump).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 else if('more' in d){S.more=!S.more;keep(drawLens)}
 else if('group' in d){S.group=d.group;drawGroups();drawRows();$('#table').scrollTop=0}
 else if(d.sort){S.desc=S.sort==d.sort&&!S.desc;S.sort=d.sort;refresh()}
 else if('theme' in d){const t=document.documentElement.dataset.theme=='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.theme=t}catch{}}
 // in a search a section narrows the matches, and a second click shows all of them again
 else if(d.tab){if(S.screen)location.hash='';S.group=S.sort='';if(S.q)S.scope=S.scope==d.tab?'':d.tab;else S.tab=d.tab;refresh();$('#table').scrollTop=0;if(document.body.classList.contains('reading')&&innerWidth<=900)location.hash=''}
 else if('tall' in d)document.body.classList.toggle('tall');else if('clear' in d){S.blend=[];S.hue={};blendChanged()}else if('copy' in d)copy(b);
 else if('wide' in d)document.body.classList.toggle('wide');
 else if('back' in d)location.hash='';
 else if('about' in d)location.hash='about';else if('none' in d)location.hash='map';
 else if(d.drop)location.hash=compareAt(S.pair.filter((n,i)=>i!=d.drop));
 else if(d.verdict){const id=b.closest('[data-of]').dataset.of;kept[id]=verdict(id)==d.verdict?'':d.verdict;try{localStorage.verdicts=JSON.stringify(kept)}catch{}keep(()=>drawEntry(byName.get(S.cur)))}
 // the player loads on a click, so that opening a genre asks nothing of YouTube
 else if(d.embed){stopTech();audio.pause();drawPlayer();b.outerHTML=`<iframe class="embed" src="https://www.youtube-nocookie.com/embed/${esc(d.embed)}?autoplay=1" title="${b.getAttribute('aria-label')}" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>`}
 else if(d.better)askBetter(d.better);
 else if('resend' in d)sendAll().then(()=>keep(drawAbout));
 else if('examples' in d)save(new Blob([JSON.stringify(given,null,1)+'\n'],{type:'application/json'}),'better-examples.json');
 else if('export' in d)save(new Blob([JSON.stringify(Object.fromEntries(Object.entries({...D.review,...kept}).filter(v=>v[1])),null,1)+'\n'],{type:'application/json'}),'review.json');
 else if('reset' in d){reset();refresh()}});
document.addEventListener('input',e=>{const el=e.target;
 if(el.dataset.dial)setDial(el);else if(el.dataset.turn)slide(el);
 else if(el.id=='q'){if(S.screen)location.hash='';S.q=el.value;S.scope=S.group='';refresh();$('#table').scrollTop=0}
 else if(el.id=='lo'||el.id=='hi'){S[el.id]=+el.value||0;drawGroups();drawRows()}});
document.addEventListener('change',e=>{const el=e.target;
 if(el.dataset.dial)setDial(el,true);else if(el.dataset.turn)slide(el,true);
 else if(el.dataset.choose)turn(el.closest('[data-fig]').dataset.fig,{[el.dataset.choose]:el.value},el.dataset.choose,true);
 else if('kit' in el.dataset){const id=el.dataset.kit;kits[id]=!!el.value;const now=P.tech&&P.last;if(now&&(now.base||now.id)==id)again(now.id)}
 else if(el.id=='mapfam'||el.id=='maphue'){M[el.id=='mapfam'?'family':'hue']=el.value;drawPlot()}
 else if((el.id=='find'||el.id=='addg')&&byName.get(el.value)?.full){if(el.id=='find'){location.hash='map='+encodeURIComponent(el.value);el.value=''}else if(!S.pair.includes(el.value))location.hash=compareAt([...S.pair,el.value])}
 else if(el.id=='feel'||el.id=='era'||el.id=='land'||el.id=='full'){S[el.id]=el.value;drawGroups();drawRows()}
 else if(el.id=='heard'){S[el.id]=el.checked;drawGroups();drawRows()}
 else if(el.dataset.pick){ // another pattern for a layer of the sketch
  const old=sketches[el.closest('.sk').dataset.sk],sk=sketches[old.id]=stack(old.of,old.bpm,old.pc,{...old.picks,[el.dataset.pick]:techs.get(el.value)});
  for(const l of Object.keys(old.layer))if(old.layer[l].every(n=>old.muted.has(n)))for(const n of sk.layer[l]||[])sk.muted.add(n);
  sk.minor=old.minor;if(old==bench){S.picked[el.dataset.pick]=el.value;drawBlend()}else keep(drawLens);again(sk.id)}});
addEventListener('keydown',e=>{
 if(e.target.type=='range'||e.target.closest?.('dialog'))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target.matches('input,select')){if(e.key=='Escape')e.target.blur();if(e.key=='Enter'&&e.target.id=='q')($('.vs')||$('#rows .tr'))?.click();return}
 const seekable=e.target.closest?.('.seek'),by={ArrowLeft:-.05,ArrowRight:.05}[e.key];
 if(seekable&&by){e.preventDefault();return seek(seekable,+seekable.getAttribute('aria-valuenow')/100+by)}
 const row=S.rows.findIndex(x=>x.n==S.cur),step=n=>{const x=S.rows[Math.max(0,Math.min(S.rows.length-1,row+n))];if(x){e.preventDefault();open(x.n,true)}},x=byName.get(S.cur);
 if(e.key=='/'){e.preventDefault();$('#q').focus()}
 else if(S.screen){const y=S.screen=='compare'&&byName.get(S.pair[e.key-1]);if(y?.clip)playClip(y.n);else if(e.key==' '&&!e.target.matches('button,a')){e.preventDefault();$('#deck .pl').click()}}
 else if(e.key=='ArrowDown')step(1);else if(e.key=='ArrowUp')step(-1);
 else if(e.key=='a'&&x?.p)toggle(S.cur);
 else if(e.key==' '&&!e.target.matches('button,a')){e.preventDefault();$('#deck .pl').click()}
 else if(x?.full&&'1234'.includes(e.key))look(LENS[e.key-1][0]);
 else if(x?.full&&e.key=='s')$('#entry [data-sketch]').click()});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{try{if(localStorage.theme)return}catch{}document.documentElement.dataset.theme=e.matches?'dark':'light'});
addEventListener('hashchange',route);
// the facts of a genre under the pointer
let hover=0;
function card(b){
 const x=byName.get(b.dataset.open),box=b.getBoundingClientRect(),c=$('#card');
 if(!x?.full||!b.isConnected||b.closest('#deck,#blend'))return;
 c.innerHTML=`<b>${esc(x.n)}</b> <span class="note">${esc(x.g)}</span>${vitals(x)}<p>${esc(x.full.definition[0][0])}</p>`;c.hidden=false;
 c.style.left=Math.max(8,Math.min(innerWidth-276,box.left))+'px';c.style.top=(box.bottom+c.offsetHeight+10>innerHeight?box.top-c.offsetHeight-6:box.bottom+6)+'px'}
if(matchMedia('(hover:hover)').matches){
 document.addEventListener('mouseover',e=>{const b=e.target.closest?.('[data-open]');clearTimeout(hover);if(b)hover=setTimeout(()=>card(b),350);else $('#card').hidden=true});
 document.addEventListener('scroll',()=>{clearTimeout(hover);$('#card').hidden=true},true)}
document.addEventListener('pointermove',e=>{
 const x=byName.get(e.target.dataset?.g),tip=$('#tip');tip.hidden=!x;if(!x)return;
 tip.innerHTML=`<b>${esc(x.n)}</b> <span>${esc(x.g)}, ${x.bpm} BPM${x.year?`, ${x.year}`:''}</span>`;tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+12)+'px';tip.style.top=e.clientY-34+'px'});
addEventListener('resize',()=>{if(S.screen=='map')drawPlot()});
$('#names').innerHTML=genres.map(x=>`<option value="${esc(x.n)}">`).join('');
