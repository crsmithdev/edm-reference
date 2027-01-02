// What the two layouts share: one list of every item, its panels, its drawings, the player, the blend and the keys.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),key=s=>s.trim().toLowerCase();
const SECTIONS=[['genres','Genres'],['drums','Drums'],['basslines','Bass'],['chords','Chords'],['structures','Structures'],['sounds','Sounds'],['instruments','Instruments'],['concepts','Concepts'],['scenes','Scenes'],['short','Short entries']];
// No yellow, amber or lime: blue leads, and the warm end stops at coral.
const HUES=['#74a9ff','#ff7186','#56d3a0','#cf8fff','#3dd3d0','#ff9a80','#a79dff','#ff92cb','#86d6ff','#b6c1d3'];
Object.assign(FAMS,{'House':'#74a9ff','Techno':'#ff7186','Trance':'#a79dff','Bass':'#cf8fff','Breakbeat and drum and bass':'#56d3a0','Hard dance and hardcore':'#ff9a80','Disco and synth':'#ff92cb','Electro and breaks':'#3dd3d0','Ambient and downtempo':'#86d6ff','Electronica':'#b6c1d3',
 'Latin and Brazilian club':'#f0837a','African club':'#e0a3a0','Asian club':'#f5b3d6','Industrial and noise':'#8f9bb8','Experimental':'#c9bdf5','Pop and wave':'#8b8cff','Phonk and internet':'#e07fe8','Game and chip':'#8fe3c4',
 'Other electronic':'#86d6ff','Rock':'#ff9a80','Latin, African and Caribbean':'#ff92cb','Hip-hop':'#74a9ff','Pop':'#a79dff','R&B, soul and gospel':'#cf8fff','Folk and country':'#56d3a0','Classical, score and world':'#c9bdf5','Metal':'#ff7186','Traditional':'#b6c1d3','Jazz':'#3dd3d0'});
const techs=new Map(D.techniques.map(t=>[t.id,t])),clips=new Map(D.clips.map(c=>[c.id,c]));
const bpmIn=p=>+(p.match(/(\d+)[^,]*bpm/i)||[])[1]||0;
const ITEMS=[
 ...D.entries.map(e=>({n:e.name,tab:'genres',g:e.family,p:e.prompt,clip:clips.get(e.clip),e,...MORE[e.name],sum:e.definition[0]?.[0]})),
 ...D.techniques.map(t=>({n:t.name,tab:t.tab,g:t.kind,p:t.words,bpm:t.bpm||0,t,sum:t.summary||t.facts[0]?.[0],when:t.year||''})),
 ...D.concepts.map(c=>({n:c.name,tab:'concepts',g:c.kind,p:c.words,c,sum:c.sum})),
 ...D.scenes.map(s=>({n:s.name,tab:'scenes',g:s.region,p:'',s,sum:s.summary,when:s.years.join(' to '),where:s.place})),
 ...D.short.map(w=>({n:w.n,tab:'short',g:w.f,p:w.p,bpm:bpmIn(w.p),sum:''}))];
const by=new Map(ITEMS.toReversed().map(x=>[x.n,x])),kinds={};
for(const x of ITEMS){x.hay=key([x.n,x.g,x.p,x.sum,x.where||''].join(' '));const k=kinds[x.tab]??=[];if(!k.includes(x.g))k.push(x.g)}
const hue=x=>FAMS[x.g]||HUES[kinds[x.tab].indexOf(x.g)%HUES.length];
const usedBy=new Map;for(const e of D.entries)for(const id of e.techniques)(usedBy.get(id)||usedBy.set(id,[]).get(id)).push(e.name);
const S={tab:'genres',cur:'Acid house',q:'',blend:['Acid house','303 acid line']};
// a page gives the order of a group
let order=(a,b)=>a.n.localeCompare(b.n);
const groups=()=>{const w=key(S.q).split(/\s+/).filter(Boolean),r=ITEMS.filter(x=>w.length?w.every(t=>x.hay.includes(t)):x.tab==S.tab);return Object.entries(Object.groupBy(r,x=>w.length?SECTIONS.find(s=>s[0]==x.tab)[1]:x.g)).map(([g,r])=>[g,r.toSorted(order)])};

/* ---------- the player: a clip, or a pattern with the page's own sounds ---------- */
const audio=new Audio;audio.preload='none';const P={id:'',h:null,t:null};
const stop=()=>{audio.pause();P.h?.stop();P.h=null;P.id=''};
const soundOf=x=>x.clip?'clip:'+x.n:x.t?.demo?'tech:'+x.t.demo:x.t?.parts?'tech:'+x.t.id:'';
function sound(id,from){
 if(!id)return;if(P.id==id&&from==null){if(id[0]=='c'&&audio.paused)audio.play();else if(id[0]=='c')audio.pause();else stop();return draw()}
 stop();P.id=id;const n=id.slice(5);
 if(id[0]=='c'){audio.src='/clips/'+encodeURIComponent(by.get(n).clip.file);if(from)audio.addEventListener('loadedmetadata',()=>audio.currentTime=from*audio.duration,{once:true});audio.play().catch(()=>{})}
 else{P.t=techs.get(n);const bars=notesOf(P.t).bars;P.h=play(P.t,Math.floor((from||0)*bars),!P.t.sections,()=>{stop();draw()})}
 draw();run()}
const on=id=>!!id&&P.id==id&&(id[0]=='t'||!audio.paused);
const spot=()=>!P.id?0:P.id[0]=='c'?audio.duration?audio.currentTime/audio.duration:0:P.h?(P.h.position()/(notesOf(P.t).bars*16))%1:0;
for(const e of ['play','pause','ended'])audio.addEventListener(e,()=>draw());
function run(){if(run.on)return;run.on=true;const f=()=>{for(const b of $$('[data-seek]'))b.style.setProperty('--at',b.dataset.seek==P.id?spot():0);if(P.id)requestAnimationFrame(f);else run.on=false};f()}

/* ---------- drawings ---------- */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const seek=(id,art,c='')=>`<div class="seek ${c}" data-seek="${esc(id)}" role="slider" tabindex="0" aria-label="Place in the sound" aria-valuenow="0" style="--at:0">${art}</div>`;
function wave(x,n=160){const p=[...D.peaks[x.clip.id]?.[1]||''].map(c=>(B64.indexOf(c)/63)**2.2),g=160/n;
 return seek('clip:'+x.n,`<svg class="wave" viewBox="0 0 ${n} 40" preserveAspectRatio="none" aria-hidden="true"><path d="${Array.from({length:n},(_,i)=>{const h=Math.max(.03,...p.slice(Math.floor(i*g),Math.floor((i+1)*g)))*19;return `M${i+.15} ${20-h}h.7v${h*2}h-.7z`}).join('')}"/></svg>`)}
/** A pattern drawn to scale: a lane for each drum, and the notes of the other parts by pitch. */
function roll(t,tall){
 if(t.sections){const W=t.sections.reduce((n,s)=>n+s[1],0),names=Object.keys(t.parts);return seek('tech:'+t.id,`<div class="form">${t.sections.map(([n,b,o])=>`<div style="flex:${b}"><i>${names.map(p=>`<u class="${o.includes(p)?'':'no'}"></u>`).join('')}</i><b>${esc(n)}</b><small>${b}</small></div>`).join('')}</div>`)}
 const W=t.bars*16,drum=Object.keys(t.parts).filter(n=>DRUMS[n]),tune=Object.entries(t.parts).filter(([n])=>!DRUMS[n]),notes=tune.flatMap(([,v])=>v),lo=Math.min(...notes.map(n=>n[2]))-1,hi=Math.max(...notes.map(n=>n[2]))+1,lane=9,th=notes.length?Math.max(tall?70:44,Math.min(96,(hi-lo)*4)):0,H=drum.length*lane+(drum.length&&th?4:0)+th;
 let s='';for(let i=0;i<W;i+=4)s+=`<rect class="bt ${i%16?'':'bar'}" x="${i}" y="0" width="${W*(i%16?.001:.0025)}" height="${H}"/>`;
 drum.forEach((n,r)=>{for(const [a,,,v] of t.parts[n])s+=`<rect x="${a+.08}" y="${r*lane+1}" width=".8" height="${lane-2}" opacity="${v<70?.45:1}"/>`});
 for(const [a,l,p] of notes)s+=`<rect x="${a}" y="${H-th+(hi-p-.5)/(hi-lo)*th}" width="${Math.max(.5,l-.12)}" height="${Math.max(3,th/(hi-lo)*.8)}"/>`;
 return `<div class="roll">${drum.length?`<div class="names" style="height:${H*(tall?1.5:1)}px">${drum.map(n=>`<span style="height:${lane/H*100}%">${n}</span>`).join('')}</div>`:''}${seek('tech:'+t.id,`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H*(tall?1.5:1)}px" aria-hidden="true">${s}</svg>`)}</div>`}

/* ---------- panels: [title, html] for each part of an item ---------- */
const go=(n,l=n)=>by.has(n)?`<button class="go" data-open="${esc(n)}" style="--c:${hue(by.get(n))}">${esc(l)}</button>`:`<span class="go out">${esc(l)}</span>`;
let refs=[];
const cite=ids=>[].concat(ids||[]).filter(i=>D.sources[i]).map(i=>{if(!refs.includes(i))refs.push(i);return `<a class="cite" href="${esc(D.sources[i].url)}" target="_blank" rel="noopener" title="${esc(D.sources[i].title)}">${refs.indexOf(i)+1}</a>`}).join('');
const facts=a=>a.map(([t,i])=>`<p>${esc(t)}${[].concat(i||[]).length?cite(i):' <span class="tpl">template</span>'}</p>`).join('');
const fill=(s,t)=>s.replace(/\{([^}]+)\}/g,(m,k)=>k=='bpm'?t.bpm:k=='accent'?ACCENT:k.split('.').reduce((o,p)=>o?.[p],t.voices)??m);
const btn=id=>`<button class="pl" data-sound="${esc(id)}" aria-label="${on(id)?'Stop':'Play'}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${on(id)?'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z':'M5 3l12 7-12 7z'}"/></svg></button>`;
const pat=(id,note='')=>{const t=techs.get(id);return `<div class="pat"><div class="hd">${btn('tech:'+id)}${by.has(t.name)?go(t.name):esc(t.name)}<small>${note||t.bpm+' BPM'}</small></div>${roll(t)}</div>`};
const dl=r=>`<dl>${r.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`,chips=(a,max=18)=>`<div class="chips">${a.slice(0,max).map(n=>go(n)).join('')}${a.length>max?`<span class="go out">and ${a.length-max} more</span>`:''}</div>`;
function panels(x,bare){
 refs=[];const o=[],add=(t,h,c='')=>h&&o.push([t,h,c]);
 if(x.e){const e=x.e,t=x.tech,own=t=>t[1]?'':'common in the family';
  add('What it is',facts(e.definition)+facts(e.origin));add('Prompt',`<p class="prompt">${esc(e.prompt)}</p>`,'pr');
  if(t.drums)add('Drums',pat(t.drums[0],own(t.drums)));if(t.basslines)add('Bass',pat(t.basslines[0],own(t.basslines)));if(t.chords)add('Chords',pat(t.chords[0],own(t.chords)));
  add('How it sounds',facts(e.tempo)+facts(e.groove)+facts(e.palette));
  add('Lineage',(x.from.length?`<h4>Came from</h4>${chips(x.from)}`:'')+(x.to.length?`<h4>Led to</h4>${chips(x.to)}`:''));
  add('Arrangement',`<div class="form">${e.structure.map(([n,b])=>`<div style="flex:${b}"><i><u></u></i><b>${esc(n)}</b><small>${b}</small></div>`).join('')}</div><p class="q">Bars. ${esc(e.structureNote||'')}</p>`);
  add('Records',`<ul>${e.references.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.artist)}, ${esc(r.title)}</a> <small>${r.year}${r.origin?', an origin record':''}</small></li>`).join('')}</ul>`);
  const kit=e.techniques.map(i=>techs.get(i)).filter(t=>['instruments','sounds'].includes(t.tab)).map(t=>t.name);if(kit.length)add('Instruments and sounds',chips(kit))}
 else if(x.t){const t=x.t;
  if(t.parts&&!bare)add(t.sections?'Form':'Pattern',`<div class="pat"><div class="hd">${btn('tech:'+t.id)}<b>${t.bpm} BPM</b><small>${notesOf(t).bars} ${notesOf(t).bars==1?'bar':'bars'}</small></div>${roll(t,true)}</div>`,'wide');
  else if(t.demo)add('Hear it',pat(t.demo));
  if(t.harmony)add('Chords',`<div class="harm">${t.harmony.list.map(c=>`<b>${esc(c[0])}</b>`).join('')}</div>`);
  add('How to make it',dl(t.recipe.map(([k,v])=>[k,esc(fill(v,t))])));add('Facts',facts(t.facts));add('Prompt words',`<p class="prompt">${esc(t.words)}</p>`,'pr');
  if(t.variations?.length)add('Variations',t.variations.slice(0,6).map(v=>`<p><b>${esc(v.name)}</b> ${esc(v.sum||'')}</p>`).join(''));
  const u=usedBy.get(t.id)||[];if(u.length)add(`Used in ${u.length} ${u.length==1?'genre':'genres'}`,chips(u));
  const s=(t.similar||[]).filter(([i])=>techs.has(i));if(s.length)add('Similar',dl(s.map(([i,w])=>[techs.get(i).name,esc(w)])))}
 else if(x.c){if(!bare)add('What it is',`<p>${esc(x.c.sum)}</p>`);add('Listen for',`<p>${esc(x.c.listen||'')}</p>`);add('Facts',facts(x.c.facts));add('Prompt words',`<p class="prompt">${esc(x.p)}</p>`,'pr')}
 else if(x.s){const s=x.s,ppl=a=>dl(a.map(([n,w,i])=>[n,esc(w)+cite(i)]));
  if(!bare)add('The scene',`<p>${esc(s.summary)}</p>`);add('What happened',dl(s.events.map(([y,w,i])=>[y,esc(w)+cite(i)])));add('Genres',chips(s.genres));if(s.people.length)add('People',ppl(s.people));if(s.labels.length)add('Labels',ppl(s.labels));if(s.places.length)add('Places',ppl(s.places))}
 else add('Prompt',`<p class="prompt">${esc(x.p)}</p>`,'pr');
 return o.map(([t,h,c])=>`<section class="${c}"><h3>${esc(t)}</h3>${h}</section>`).join('')}
const facets=x=>[['Tempo',x.range?x.range.join(' to ')+' BPM':x.bpm?x.bpm+' BPM':''],['Key',x.k],[x.tab=='genres'||x.s?'Began':'Made',x.when],['Where',x.where],['Maker',x.t?.by]].filter(f=>f[1]);

/* ---------- the blend, moving and the keys ---------- */
function weave(){const seen=new Set,out=[],had={},kind=t=>/\bbpm\b/i.test(t)?'t':/^[a-g](#|b| sharp| flat)? (major|minor)$/i.test(t)?'k':'';
 const ls=S.blend.map(n=>by.get(n).p.split(',').map(t=>t.trim()).filter(t=>{const k=kind(t);if(k&&had[k])return false;if(k)had[k]=1;return t}));
 for(let i=0;i<Math.max(0,...ls.map(l=>l.length));i++)ls.forEach((l,j)=>{if(l[i]&&!seen.has(key(l[i]))){seen.add(key(l[i]));out.push([l[i],S.blend[j]])}});return out}
const mix=()=>`<div class="mix"><div class="stops">${S.blend.map(n=>`<button data-drop="${esc(n)}" style="--c:${hue(by.get(n))}" title="Remove">${esc(n)}</button>`).join('')||'<span>The blend is empty</span>'}</div><p>${weave().map(([t,n])=>`<u style="--c:${hue(by.get(n))}">${esc(t)}</u>`).join(', ')}</p><button class="act" data-copy ${S.blend.length?'':'disabled'}>Copy prompt</button></div>`;
const addBtn=x=>x.p?`<button class="act" data-blend>${S.blend.includes(x.n)?'In the blend':'Add to blend'}</button>`:'';
const tabs=()=>SECTIONS.map(([id,l])=>`<button data-tab="${id}" aria-pressed="${!S.q&&S.tab==id}">${l} <small>${ITEMS.filter(x=>x.tab==id).length}</small></button>`).join('');
function open(n){const x=by.get(n);if(!x)return;S.cur=n;if(!S.q)S.tab=x.tab;history.replaceState(null,'','#'+encodeURIComponent(n));draw(true)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-open],[data-sound],[data-blend],[data-copy],[data-tab],[data-drop],[data-seek]');if(!b)return;const d=b.dataset;
 if(d.sound!=null)sound(d.sound);else if(d.seek!=null){const r=b.getBoundingClientRect();sound(d.seek,(e.clientX-r.left)/r.width)}else if(d.open)open(d.open);
 else if(d.tab){S.q=$('#q').value='';S.tab=d.tab;open(ITEMS.find(x=>x.tab==d.tab&&(d.tab!='genres'||x.n=='Acid house')).n)}
 else if(d.drop){S.blend=S.blend.filter(n=>n!=d.drop);draw()}else if('blend' in d){S.blend=S.blend.includes(S.cur)?S.blend.filter(n=>n!=S.cur):[...S.blend,S.cur].slice(-3);draw()}
 else{const t=weave().map(w=>w[0]).join(', ');try{await navigator.clipboard.writeText(t)}catch{const a=document.body.appendChild(Object.assign(document.createElement('textarea'),{value:t}));a.select();document.execCommand('copy');a.remove()}b.textContent='Copied';setTimeout(()=>b.textContent='Copy prompt',1200)}});
addEventListener('keydown',e=>{if(e.composedPath()[0]!=e.target||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.matches('input')){if(e.key=='Escape')e.target.blur();if(e.key=='Enter'){const g=groups().flatMap(x=>x[1]),h=g.find(x=>key(x.n)==key(S.q))||g[0];if(h)open(h.n);e.target.blur()}return}
 const r=groups().flatMap(g=>g[1]),i=r.findIndex(x=>x.n==S.cur),s={ArrowDown:1,ArrowUp:-1}[e.key];
 if(s){e.preventDefault();const x=r[Math.max(0,Math.min(r.length-1,i+s))];if(x)open(x.n)}else if(e.key=='/'){e.preventDefault();$('#q').focus()}else if(e.key==' '&&!e.target.matches('button')){e.preventDefault();sound(soundOf(by.get(S.cur)))}});
function start(){const n=decodeURIComponent(location.hash.slice(1));if(by.has(n)){S.cur=n;S.tab=by.get(n).tab}$('#q').oninput=e=>{S.q=e.target.value;draw(true)};addEventListener('hashchange',()=>open(decodeURIComponent(location.hash.slice(1))));draw(true)}
